const fs = require("fs");
const http = require("http");
const os = require("os");
const path = require("path");
const { spawn } = require("child_process");
const { openDb, seedIfEmpty, exportSnapshot, restoreSnapshot, mergeSnapshots } = require("../server/db");

function assert(cond, message) {
  if (!cond) throw new Error(message);
  console.log("ok:", message);
}

function tempDb() {
  return path.join(fs.mkdtempSync(path.join(os.tmpdir(), "barrile-")), "test.sqlite");
}

function startMockGithub() {
  const files = new Map();
  let shaCounter = 1;
  let conflictOnce = false;
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, "http://127.0.0.1");
    const match = url.pathname.match(/^\/repos\/([^/]+\/[^/]+)\/contents\/(.+)$/);
    if (!match) {
      res.writeHead(404, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ message: "not found" }));
      return;
    }
    const key = decodeURIComponent(match[2]);
    if (req.method === "GET") {
      const file = files.get(key);
      if (!file) {
        res.writeHead(404, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ message: "Not Found" }));
        return;
      }
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({
        sha: file.sha,
        encoding: "base64",
        content: Buffer.from(file.body).toString("base64"),
      }));
      return;
    }
    if (req.method === "PUT") {
      let raw = "";
      req.on("data", (chunk) => { raw += chunk; });
      req.on("end", () => {
        const body = JSON.parse(raw || "{}");
        const current = files.get(key);
        if (conflictOnce && current) {
          conflictOnce = false;
          const remote = JSON.parse(current.body);
          remote.submissions = remote.submissions || [];
          remote.submissions.push({
            id: "sub-remote",
            type: "add",
            status: "pending",
            payload: JSON.stringify({ fullName: "Remote Person", living: true }),
            submitted_by: "Other Writer",
            note: "",
            review_note: "",
            created_at: new Date().toISOString(),
            reviewed_at: null,
          });
          current.body = JSON.stringify(remote);
          current.sha = "sha-" + (++shaCounter);
          res.writeHead(409, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ message: "sha conflict" }));
          return;
        }
        if (current && body.sha && body.sha !== current.sha) {
          res.writeHead(409, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ message: "sha conflict" }));
          return;
        }
        if (!current && body.sha) {
          res.writeHead(409, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ message: "sha conflict" }));
          return;
        }
        const sha = "sha-" + (++shaCounter);
        files.set(key, { sha, body: Buffer.from(body.content, "base64").toString("utf8") });
        res.writeHead(current ? 200 : 201, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ content: { sha } }));
      });
      return;
    }
    res.writeHead(405);
    res.end();
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      resolve({
        server,
        files,
        port: server.address().port,
        triggerConflict() { conflictOnce = true; },
      });
    });
  });
}

function waitForHealth(port) {
  const started = Date.now();
  return new Promise((resolve, reject) => {
    const tick = () => {
      fetch(`http://127.0.0.1:${port}/api/health`)
        .then((res) => res.json())
        .then((data) => resolve(data))
        .catch(() => {
          if (Date.now() - started > 8000) reject(new Error("server did not start"));
          else setTimeout(tick, 100);
        });
    };
    tick();
  });
}

function startApp(env) {
  const child = spawn(process.execPath, ["server/index.js"], {
    cwd: path.join(__dirname, ".."),
    env: { ...process.env, ...env },
    stdio: ["ignore", "pipe", "pipe"],
  });
  let output = "";
  child.stdout.on("data", (chunk) => { output += chunk; });
  child.stderr.on("data", (chunk) => { output += chunk; });
  child.output = () => output;
  return child;
}

async function stopApp(child) {
  if (!child || child.exitCode !== null) return;
  child.kill("SIGTERM");
  await new Promise((resolve) => child.on("exit", resolve));
}

(async () => {
  const dbPath = tempDb();
  const db = openDb({ path: dbPath, seed: false });
  seedIfEmpty(db);
  const exported = exportSnapshot(db);
  assert(exported.people.length > 250, "snapshot export includes the family");
  assert(!exported.sessions, "snapshot excludes auth sessions");
  db.prepare("INSERT INTO sessions (token, created_at, expires_at) VALUES ('tok', 'now', 'later')").run();
  db.exec("DELETE FROM people");
  db.exec("DELETE FROM unions");
  db.exec("DELETE FROM links");
  restoreSnapshot(db, exported);
  const restored = exportSnapshot(db);
  assert(restored.people.length === exported.people.length, "snapshot restore brings people back");
  assert(restored.links.length === exported.links.length, "snapshot restore brings relationships back");
  assert(db.prepare("SELECT COUNT(*) AS n FROM sessions").get().n === 1, "restore leaves local sessions alone");
  const glen = restored.people.find((person) => person.id === "glen-kenyon");
  const scott = restored.people.find((person) => person.id === "scott-husband");
  assert(glen && glen.name === "Glen Kenyon", "restored snapshot keeps Glen with one N");
  assert(scott && scott.name === "Scott", "restored snapshot keeps Scott");

  const merged = mergeSnapshots(
    { people: [{ id: "a", name: "Remote" }], unions: [], links: [], submissions: [{ id: "s1", status: "pending", created_at: "2026-01-01" }], history: [] },
    { people: [{ id: "b", name: "Local" }], unions: [], links: [], submissions: [{ id: "s2", status: "pending", created_at: "2026-01-02" }], history: [] },
    { people: [], unions: [], links: [], submissions: [], history: [] }
  );
  assert(merged.people.some((row) => row.id === "a") && merged.people.some((row) => row.id === "b"), "merge keeps both sides of a conflict");
  assert(merged.submissions.length === 2, "merge keeps submissions from both writers");
  db.close();

  const mock = await startMockGithub();
  const appPort = 3100 + Math.floor(Math.random() * 200);
  const appDb = tempDb();
  const passcode = "test-passcode-not-for-production";
  const child = startApp({
    PORT: String(appPort),
    BARRILE_DB: appDb,
    ADMIN_PASSCODE: passcode,
    GITHUB_DATA_TOKEN: "test-token",
    GITHUB_DATA_REPO: "tim/barrile-data",
    GITHUB_DATA_BRANCH: "main",
    GITHUB_DATA_PATH: "data/barrile-state.json",
    GITHUB_API_BASE: `http://127.0.0.1:${mock.port}`,
  });
  try {
    const health = await waitForHealth(appPort);
    assert(health.ok === true, "health stays fast and ok");
    assert(health.persistence && health.persistence.enabled === true, "health reports GitHub persistence enabled");
    assert(health.persistence.synced === true, "initial snapshot is uploaded when the GitHub file is missing");
    assert(mock.files.has("data/barrile-state.json"), "startup created the GitHub snapshot");

    const submit = await fetch(`http://127.0.0.1:${appPort}/api/submissions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "add",
        connectedId: "tim",
        relationship: "child",
        fullName: "Persist Child",
        living: true,
        submittedBy: "Tester",
      }),
    });
    assert(submit.status === 201, "submission succeeds with GitHub persistence");
    const stored = JSON.parse(mock.files.get("data/barrile-state.json").body);
    assert(stored.submissions.some((row) => row.status === "pending" && row.payload.includes("Persist Child")), "pending submission is written to the GitHub snapshot");
    const tree = await fetch(`http://127.0.0.1:${appPort}/api/tree`).then((res) => res.json());
    assert(!tree.people.some((person) => person.name === "Persist Child"), "pending submission still does not change the live tree");

    mock.triggerConflict();
    const second = await fetch(`http://127.0.0.1:${appPort}/api/submissions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "add",
        connectedId: "tim",
        relationship: "child",
        fullName: "Conflict Child",
        living: true,
        submittedBy: "Tester",
      }),
    });
    assert(second.status === 201, "submission retries cleanly after a SHA conflict");
    const afterConflict = JSON.parse(mock.files.get("data/barrile-state.json").body);
    assert(afterConflict.submissions.some((row) => row.id === "sub-remote"), "conflict retry keeps the other writer's submission");
    assert(afterConflict.submissions.some((row) => row.payload.includes("Conflict Child")), "conflict retry keeps the local submission");

    const login = await fetch(`http://127.0.0.1:${appPort}/api/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ passcode }),
    });
    const cookie = login.headers.get("set-cookie") || "";
    assert(login.ok, "local admin login works");
    assert(/HttpOnly/i.test(cookie), "local admin cookie stays HttpOnly");
    assert(!/;\s*Secure/i.test(cookie), "local HTTP login does not set Secure");

    const httpsLogin = await fetch(`http://127.0.0.1:${appPort}/api/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Forwarded-Proto": "https" },
      body: JSON.stringify({ passcode }),
    });
    const httpsCookie = httpsLogin.headers.get("set-cookie") || "";
    assert(httpsLogin.ok && /;\s*Secure/i.test(httpsCookie), "HTTPS requests set the Secure cookie flag");

    let limited = 0;
    for (let i = 0; i < 9; i++) {
      const attempt = await fetch(`http://127.0.0.1:${appPort}/api/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Forwarded-For": "203.0.113.9" },
        body: JSON.stringify({ passcode: "wrong-passcode" }),
      });
      if (attempt.status === 429) limited++;
    }
    assert(limited > 0, "admin login is rate limited after repeated failures");
    assert(!child.output().includes(passcode), "server logs do not print the admin passcode");
  } finally {
    await stopApp(child);
  }

  const restartDb = tempDb();
  const restarted = startApp({
    PORT: String(appPort + 1),
    BARRILE_DB: restartDb,
    ADMIN_PASSCODE: passcode,
    GITHUB_DATA_TOKEN: "test-token",
    GITHUB_DATA_REPO: "tim/barrile-data",
    GITHUB_API_BASE: `http://127.0.0.1:${mock.port}`,
  });
  try {
    await waitForHealth(appPort + 1);
    const pending = JSON.parse(mock.files.get("data/barrile-state.json").body);
    const restoredDb = openDb({ path: restartDb, seed: false });
    const count = restoredDb.prepare("SELECT COUNT(*) AS n FROM submissions WHERE status = 'pending'").get().n;
    assert(count === pending.submissions.filter((row) => row.status === "pending").length, "restart restores pending submissions from GitHub");
    assert(count >= 3, "restored queue includes the earlier pending submissions");
    restoredDb.close();
  } finally {
    await stopApp(restarted);
    mock.server.close();
  }

  console.log("persistence tests passed");
})().catch((err) => {
  console.error("persistence tests failed:", err.message);
  process.exit(1);
});
