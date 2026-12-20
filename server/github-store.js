const { exportSnapshot, restoreSnapshot, mergeSnapshots, seedIfEmpty } = require("./db");

function githubConfig() {
  const token = process.env.GITHUB_DATA_TOKEN || "";
  const repo = process.env.GITHUB_DATA_REPO || "";
  if (!token || !repo) return null;
  return {
    token,
    repo,
    branch: process.env.GITHUB_DATA_BRANCH || "main",
    path: process.env.GITHUB_DATA_PATH || "data/barrile-state.json",
    apiBase: (process.env.GITHUB_API_BASE || "https://api.github.com").replace(/\/$/, ""),
  };
}

function persistenceEnabled() {
  return Boolean(githubConfig());
}

const state = {
  enabled: false,
  synced: false,
  lastError: "",
  sha: "",
  lastSynced: null,
  queue: Promise.resolve(),
};

function persistenceStatus() {
  return {
    enabled: state.enabled,
    synced: state.enabled ? state.synced : false,
  };
}

function enqueue(task) {
  const run = state.queue.then(task, task);
  state.queue = run.catch(() => {});
  return run;
}

async function githubRequest(config, method, urlPath, body) {
  const response = await fetch(config.apiBase + urlPath, {
    method,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${config.token}`,
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "barrile-family-tree",
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await response.text();
  let data = null;
  if (text) {
    try { data = JSON.parse(text); } catch { data = { message: text }; }
  }
  return { status: response.status, data };
}

function contentsPath(config) {
  const encoded = config.path.split("/").map(encodeURIComponent).join("/");
  return `/repos/${config.repo}/contents/${encoded}`;
}

async function readRemote(config) {
  const result = await githubRequest(config, "GET", `${contentsPath(config)}?ref=${encodeURIComponent(config.branch)}`);
  if (result.status === 404) return null;
  if (result.status !== 200) {
    throw new Error(`GitHub read failed with status ${result.status}`);
  }
  let encoded = result.data && result.data.content;
  if ((!encoded || !String(encoded).trim()) && result.data && result.data.git_url) {
    const blobUrl = String(result.data.git_url);
    const blobPath = blobUrl.startsWith("http") ? blobUrl.slice(config.apiBase.length) : blobUrl;
    const blob = await githubRequest(config, "GET", blobPath);
    if (blob.status !== 200) throw new Error(`GitHub blob read failed with status ${blob.status}`);
    encoded = blob.data && blob.data.content;
  }
  const json = Buffer.from(String(encoded || "").replace(/\n/g, ""), "base64").toString("utf8");
  return { sha: result.data.sha, snapshot: JSON.parse(json) };
}

async function writeRemote(config, snapshot, sha) {
  const body = {
    message: "Update Barrile family tree state",
    content: Buffer.from(JSON.stringify(snapshot)).toString("base64"),
    branch: config.branch,
  };
  if (sha) body.sha = sha;
  const result = await githubRequest(config, "PUT", contentsPath(config), body);
  return result;
}

async function uploadSnapshot(db, config) {
  let lastError = null;
  for (let attempt = 0; attempt < 6; attempt++) {
    const local = exportSnapshot(db);
    const remote = await readRemote(config);
    let next = local;
    if (remote && state.lastSynced && remote.sha !== state.sha) {
      next = mergeSnapshots(remote.snapshot, local, state.lastSynced);
      restoreSnapshot(db, next);
    } else if (remote && !state.lastSynced) {
      next = mergeSnapshots(remote.snapshot, local, null);
      restoreSnapshot(db, next);
    }
    const result = await writeRemote(config, next, remote ? remote.sha : "");
    if (result.status === 200 || result.status === 201) {
      state.sha = result.data && result.data.content && result.data.content.sha ? result.data.content.sha : state.sha;
      state.lastSynced = next;
      state.synced = true;
      state.lastError = "";
      return next;
    }
    if (result.status === 409 || result.status === 422) {
      lastError = new Error("GitHub snapshot conflict");
      continue;
    }
    throw new Error(`GitHub write failed with status ${result.status}`);
  }
  state.synced = false;
  state.lastError = "conflict";
  throw lastError || new Error("GitHub snapshot conflict");
}

async function initializePersistence(db) {
  const config = githubConfig();
  state.enabled = Boolean(config);
  state.synced = false;
  state.sha = "";
  state.lastSynced = null;
  if (!config) {
    seedIfEmpty(db);
    return persistenceStatus();
  }
  const remote = await readRemote(config);
  if (remote) {
    restoreSnapshot(db, remote.snapshot);
    state.sha = remote.sha;
    state.lastSynced = remote.snapshot;
    state.synced = true;
    return persistenceStatus();
  }
  seedIfEmpty(db);
  await uploadSnapshot(db, config);
  return persistenceStatus();
}

function persistDatabase(db) {
  const config = githubConfig();
  if (!config) return Promise.resolve();
  return enqueue(() => uploadSnapshot(db, config));
}

module.exports = {
  githubConfig,
  persistenceEnabled,
  persistenceStatus,
  initializePersistence,
  persistDatabase,
};
