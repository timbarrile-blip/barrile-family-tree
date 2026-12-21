const crypto = require("crypto");
const path = require("path");
const express = require("express");
const notes = require("../data/notes");
const { openDb, loadTree, rowPerson } = require("./db");
const { initializePersistence, persistDatabase, persistenceStatus } = require("./github-store");
const { buildPosterPdf } = require("./poster");

const PORT = Number(process.env.PORT || 3000);
const COOKIE = "barrile_admin";
const SESSION_MS = 12 * 60 * 60 * 1000;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_FAILURES = 8;

const db = openDb({ seed: false });
const app = express();
const loginFailures = new Map();

app.set("trust proxy", 1);
app.disable("x-powered-by");
app.use(express.json({ limit: "200kb" }));
app.use(express.static(path.join(__dirname, "..", "public")));

function nowIso() {
  return new Date().toISOString();
}

function id(prefix) {
  return prefix + "-" + crypto.randomBytes(8).toString("hex");
}

function adminSecret() {
  return process.env.ADMIN_PASSCODE || "";
}

function parseCookies(header) {
  const out = {};
  String(header || "")
    .split(";")
    .forEach((part) => {
      const idx = part.indexOf("=");
      if (idx === -1) return;
      out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
    });
  return out;
}

function safeEqual(a, b) {
  const left = Buffer.from(String(a));
  const right = Buffer.from(String(b));
  if (left.length !== right.length) {
    crypto.timingSafeEqual(left, Buffer.alloc(left.length));
    return false;
  }
  return crypto.timingSafeEqual(left, right);
}

function readSession(req) {
  const token = parseCookies(req.headers.cookie)[COOKIE];
  if (!token) return null;
  const row = db.prepare("SELECT * FROM sessions WHERE token = ?").get(token);
  if (!row) return null;
  if (Date.parse(row.expires_at) < Date.now()) {
    db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
    return null;
  }
  return row;
}

function requireAdmin(req, res, next) {
  if (!adminSecret()) {
    return res.status(401).json({ error: "Admin is locked until the admin passcode is set." });
  }
  if (!readSession(req)) {
    return res.status(401).json({ error: "Admin sign-in required." });
  }
  next();
}

function requestIsHttps(req) {
  if (req.secure) return true;
  const forwarded = String(req.headers["x-forwarded-proto"] || "").split(",")[0].trim().toLowerCase();
  return forwarded === "https";
}

function cookieSecure(req) {
  if (req.secure) return true;
  if (process.env.NODE_ENV === "production" && requestIsHttps(req)) return true;
  return false;
}

function setSessionCookie(req, res, token) {
  const parts = [
    `${COOKIE}=${encodeURIComponent(token)}`,
    "HttpOnly",
    "Path=/",
    "SameSite=Lax",
    `Max-Age=${Math.floor(SESSION_MS / 1000)}`,
  ];
  if (cookieSecure(req)) parts.push("Secure");
  res.setHeader("Set-Cookie", parts.join("; "));
}

function clearSessionCookie(req, res) {
  const parts = [`${COOKIE}=`, "HttpOnly", "Path=/", "SameSite=Lax", "Max-Age=0"];
  if (cookieSecure(req)) parts.push("Secure");
  res.setHeader("Set-Cookie", parts.join("; "));
}

function clientKey(req) {
  return req.ip || req.socket.remoteAddress || "unknown";
}

function loginBlocked(req) {
  const key = clientKey(req);
  const rec = loginFailures.get(key);
  if (!rec) return false;
  if (Date.now() - rec.start > LOGIN_WINDOW_MS) {
    loginFailures.delete(key);
    return false;
  }
  return rec.count >= LOGIN_MAX_FAILURES;
}

function recordLoginFailure(req) {
  const key = clientKey(req);
  const now = Date.now();
  const rec = loginFailures.get(key);
  if (!rec || now - rec.start > LOGIN_WINDOW_MS) {
    loginFailures.set(key, { count: 1, start: now });
    return;
  }
  rec.count += 1;
}

function clearLoginFailures(req) {
  loginFailures.delete(clientKey(req));
}

function cleanText(value, max = 400) {
  return String(value || "").trim().slice(0, max);
}

function getPerson(personId) {
  const row = db.prepare("SELECT * FROM people WHERE id = ?").get(personId);
  return row ? rowPerson(row) : null;
}

function slugName(name) {
  const base = cleanText(name, 80)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40) || "person";
  let candidate = base;
  let n = 2;
  while (db.prepare("SELECT id FROM people WHERE id = ?").get(candidate)) {
    candidate = `${base}-${n++}`;
  }
  return candidate;
}

function spouseIds(personId) {
  return db
    .prepare("SELECT partner_a, partner_b FROM unions WHERE partner_a = ? OR partner_b = ?")
    .all(personId, personId)
    .map((row) => (row.partner_a === personId ? row.partner_b : row.partner_a));
}

function parentIds(personId) {
  return db.prepare("SELECT parent_id FROM links WHERE child_id = ?").all(personId).map((row) => row.parent_id);
}

function insertPerson(person) {
  const living = person.living ? 1 : 0;
  db.prepare(`
    INSERT INTO people (id, name, living, birth, death, birth_place, death_place, notes, branch, generation, sort_order, rel, likely, aliases)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    person.id,
    person.name,
    living,
    living ? "" : person.birth || "",
    living ? "" : person.death || "",
    living ? "" : person.birthPlace || "",
    living ? "" : person.deathPlace || "",
    living ? "" : person.notes || "",
    person.branch || "barrile",
    person.generation ?? 0,
    person.order ?? 0,
    person.rel || "",
    person.likely ? 1 : 0,
    JSON.stringify(person.aliases || [])
  );
}

function updatePerson(personId, patch) {
  const current = getPerson(personId);
  if (!current) return null;
  const next = { ...current, ...patch };
  const living = next.living ? 1 : 0;
  db.prepare(`
    UPDATE people SET name = ?, living = ?, birth = ?, death = ?, birth_place = ?, death_place = ?, notes = ?, branch = ?, generation = ?, sort_order = ?, rel = ?, likely = ?, aliases = ?
    WHERE id = ?
  `).run(
    next.name,
    living,
    living ? "" : next.birth || "",
    living ? "" : next.death || "",
    living ? "" : next.birthPlace || "",
    living ? "" : next.deathPlace || "",
    living ? "" : next.notes || "",
    next.branch || "barrile",
    Number(next.generation) || 0,
    Number(next.order) || 0,
    next.rel || "",
    next.likely ? 1 : 0,
    JSON.stringify(next.aliases || []),
    personId
  );
  return getPerson(personId);
}

function addLink(parentId, childId, kind = "birth", likely = false) {
  db.prepare(`
    INSERT OR IGNORE INTO links (parent_id, child_id, union_id, kind, likely)
    VALUES (?, ?, '', ?, ?)
  `).run(parentId, childId, kind, likely ? 1 : 0);
}

function addUnion(a, b) {
  const existing = db
    .prepare("SELECT id FROM unions WHERE (partner_a = ? AND partner_b = ?) OR (partner_a = ? AND partner_b = ?)")
    .get(a, b, b, a);
  if (existing) return existing.id;
  const unionId = id("u");
  db.prepare("INSERT INTO unions (id, partner_a, partner_b, date, place, notes, likely) VALUES (?, ?, ?, '', '', '', 0)").run(unionId, a, b);
  return unionId;
}

function applyAdd(payload) {
  const target = getPerson(payload.connectedId);
  if (!target) throw new Error("Connected person was not found.");
  const living = Boolean(payload.living);
  const person = {
    id: slugName(payload.fullName),
    name: cleanText(payload.fullName, 120),
    living,
    birth: living ? "" : cleanText(payload.birthYear, 40),
    death: living ? "" : cleanText(payload.deathYear, 40),
    notes: living ? "" : cleanText(payload.sourceNote, 800),
    branch: target.branch,
    generation: target.generation,
    order: (target.order || 0) + 0.1,
    rel: "",
    likely: false,
    aliases: [],
  };
  const relationship = payload.relationship;
  if (relationship === "child") person.generation = target.generation + 1;
  if (relationship === "parent") person.generation = target.generation - 1;
  if (relationship === "spouse" || relationship === "sibling") person.generation = target.generation;
  person.rel = relationshipLabel(relationship, target.name);
  insertPerson(person);

  if (relationship === "child") {
    addLink(target.id, person.id);
    for (const spouseId of spouseIds(target.id)) addLink(spouseId, person.id);
  } else if (relationship === "spouse") {
    addUnion(target.id, person.id);
  } else if (relationship === "parent") {
    addLink(person.id, target.id);
  } else if (relationship === "sibling") {
    const parents = parentIds(target.id);
    if (!parents.length) throw new Error("That person has no parents on the tree, so a sibling cannot be attached automatically.");
    for (const parentId of parents) addLink(parentId, person.id);
  } else {
    throw new Error("Unknown relationship.");
  }
  return person;
}

function relationshipLabel(relationship, targetName) {
  if (relationship === "child") return `Child of ${targetName}`;
  if (relationship === "spouse") return `Spouse of ${targetName}`;
  if (relationship === "parent") return `Parent of ${targetName}`;
  if (relationship === "sibling") return `Sibling of ${targetName}`;
  return "";
}

function applyEdit(payload) {
  const current = getPerson(payload.personId);
  if (!current) throw new Error("Person was not found.");
  const living = payload.living === undefined ? current.living : Boolean(payload.living);
  const patch = {
    name: payload.fullName ? cleanText(payload.fullName, 120) : current.name,
    living,
    rel: payload.relationshipLabel ? cleanText(payload.relationshipLabel, 160) : current.rel,
  };
  if (!living) {
    if (payload.birthYear !== undefined) patch.birth = cleanText(payload.birthYear, 40);
    if (payload.deathYear !== undefined) patch.death = cleanText(payload.deathYear, 40);
    if (payload.sourceNote !== undefined) patch.notes = cleanText(payload.sourceNote, 800);
  }
  return updatePerson(current.id, patch);
}

function validateSubmission(body) {
  const type = body.type === "edit" ? "edit" : body.type === "add" ? "add" : "";
  if (!type) throw new Error("Choose whether you are adding a person or suggesting an edit.");
  const submittedBy = cleanText(body.submittedBy, 80);
  if (!submittedBy) throw new Error("Please enter your name.");
  const living = Boolean(body.living);
  const payload = {
    type,
    living,
    fullName: cleanText(body.fullName, 120),
    submittedBy,
    note: cleanText(body.note, 800),
    birthYear: living ? "" : cleanText(body.birthYear, 40),
    deathYear: living ? "" : cleanText(body.deathYear, 40),
    sourceNote: living ? "" : cleanText(body.sourceNote, 800),
  };
  if (!payload.fullName) throw new Error("Please enter the person's full name.");
  if (type === "add") {
    payload.connectedId = cleanText(body.connectedId, 80);
    payload.relationship = cleanText(body.relationship, 20);
    if (!getPerson(payload.connectedId)) throw new Error("Choose a relative who is already on the tree.");
    if (!["child", "spouse", "parent", "sibling"].includes(payload.relationship)) {
      throw new Error("Choose how the new person is connected.");
    }
  } else {
    payload.personId = cleanText(body.personId, 80);
    payload.relationshipLabel = cleanText(body.relationshipLabel, 160);
    if (!getPerson(payload.personId)) throw new Error("Choose the person you want to correct.");
  }
  return payload;
}

async function persistOrFail(res) {
  try {
    await persistDatabase(db);
    return true;
  } catch (err) {
    res.status(503).json({ error: "The change was saved locally but could not be written to persistent storage." });
    return false;
  }
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, persistence: persistenceStatus() });
});

app.get("/api/tree", (_req, res) => {
  res.json(loadTree(db, { admin: false }));
});

app.get("/api/poster.pdf", async (req, res) => {
  try {
    const pdf = await buildPosterPdf(loadTree(db, { admin: false }));
    const preview = String(req.query.preview || "") === "1";
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `${preview ? "inline" : "attachment"}; filename="Barrile-Family-Tree-11x17-Poster.pdf"`
    );
    res.setHeader("Cache-Control", "no-store");
    res.send(pdf);
  } catch (err) {
    console.error("Could not build the poster PDF:", err.message);
    if (!res.headersSent) res.status(500).json({ error: "Could not build the poster PDF." });
  }
});

app.get("/api/notes", (_req, res) => {
  res.json(notes);
});

app.get("/api/people", (req, res) => {
  const q = cleanText(req.query.q, 80).toLowerCase();
  const tree = loadTree(db, { admin: false });
  const people = tree.people
    .filter((person) => {
      if (!q) return true;
      const hay = [person.name, person.rel, ...(person.aliases || [])].join(" ").toLowerCase();
      return hay.includes(q);
    })
    .map((person) => ({ id: person.id, name: person.name, living: person.living, rel: person.rel, branch: person.branch }));
  res.json({ people });
});

app.post("/api/submissions", async (req, res) => {
  try {
    const payload = validateSubmission(req.body || {});
    const submissionId = id("sub");
    db.prepare(`
      INSERT INTO submissions (id, type, status, payload, submitted_by, note, created_at)
      VALUES (?, ?, 'pending', ?, ?, ?, ?)
    `).run(submissionId, payload.type, JSON.stringify(payload), payload.submittedBy, payload.note, nowIso());
    if (!(await persistOrFail(res))) return;
    res.status(201).json({ ok: true, id: submissionId, message: "Submitted for Tim's review" });
  } catch (err) {
    if (!res.headersSent) res.status(400).json({ error: err.message || "Could not save that submission." });
  }
});

app.get("/api/admin/session", (req, res) => {
  const configured = Boolean(adminSecret());
  res.json({ configured, authenticated: configured && Boolean(readSession(req)) });
});

app.post("/api/admin/login", (req, res) => {
  if (loginBlocked(req)) return res.status(429).json({ error: "Too many sign-in attempts. Try again later." });
  const secret = adminSecret();
  if (!secret) return res.status(401).json({ error: "Admin is locked until the admin passcode is set." });
  const passcode = String((req.body && req.body.passcode) || "");
  if (!safeEqual(passcode, secret)) {
    recordLoginFailure(req);
    return res.status(401).json({ error: "That passcode is not correct." });
  }
  clearLoginFailures(req);
  const token = crypto.randomBytes(32).toString("hex");
  const created = nowIso();
  const expires = new Date(Date.now() + SESSION_MS).toISOString();
  db.prepare("INSERT INTO sessions (token, created_at, expires_at) VALUES (?, ?, ?)").run(token, created, expires);
  setSessionCookie(req, res, token);
  res.json({ ok: true });
});

app.post("/api/admin/logout", (req, res) => {
  const token = parseCookies(req.headers.cookie)[COOKIE];
  if (token) db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
  clearSessionCookie(req, res);
  res.json({ ok: true });
});

app.get("/api/admin/tree", requireAdmin, (_req, res) => {
  res.json(loadTree(db, { admin: true }));
});

app.get("/api/admin/submissions", requireAdmin, (req, res) => {
  const status = cleanText(req.query.status, 20) || "pending";
  const rows = db.prepare("SELECT * FROM submissions WHERE status = ? ORDER BY created_at DESC").all(status);
  res.json({
    submissions: rows.map((row) => ({
      id: row.id,
      type: row.type,
      status: row.status,
      payload: JSON.parse(row.payload),
      submittedBy: row.submitted_by,
      note: row.note,
      reviewNote: row.review_note,
      createdAt: row.created_at,
      reviewedAt: row.reviewed_at,
    })),
  });
});

app.get("/api/admin/history", requireAdmin, (_req, res) => {
  const rows = db.prepare("SELECT * FROM history ORDER BY created_at DESC LIMIT 200").all();
  res.json({ history: rows });
});

app.get("/api/admin/export", requireAdmin, (_req, res) => {
  const tree = loadTree(db, { admin: true });
  res.setHeader("Content-Disposition", "attachment; filename=barrile-family-tree.json");
  res.json({ exportedAt: nowIso(), ...tree });
});

function recordHistory(submissionId, action, summary, detail) {
  db.prepare("INSERT INTO history (id, submission_id, action, summary, detail, created_at) VALUES (?, ?, ?, ?, ?, ?)").run(
    id("hist"),
    submissionId || null,
    action,
    summary,
    detail || "",
    nowIso()
  );
}

app.post("/api/admin/submissions/:id/approve", requireAdmin, async (req, res) => {
  const row = db.prepare("SELECT * FROM submissions WHERE id = ?").get(req.params.id);
  if (!row || row.status !== "pending") return res.status(404).json({ error: "Pending submission not found." });
  try {
    const payload = { ...JSON.parse(row.payload), ...(req.body && req.body.payload ? req.body.payload : {}) };
    if (payload.living) {
      payload.birthYear = "";
      payload.deathYear = "";
      payload.sourceNote = "";
    }
    let summary = "";
    db.exec("BEGIN");
    try {
      if (row.type === "add") {
        const person = applyAdd(payload);
        summary = `Approved addition of ${person.name}`;
      } else {
        const person = applyEdit(payload);
        summary = `Approved edit to ${person.name}`;
      }
      db.prepare("UPDATE submissions SET status = 'approved', payload = ?, review_note = ?, reviewed_at = ? WHERE id = ?").run(
        JSON.stringify(payload),
        cleanText(req.body && req.body.reviewNote, 400),
        nowIso(),
        row.id
      );
      recordHistory(row.id, "approved", summary, JSON.stringify(payload));
      db.exec("COMMIT");
    } catch (err) {
      db.exec("ROLLBACK");
      throw err;
    }
    if (!(await persistOrFail(res))) return;
    res.json({ ok: true, message: summary });
  } catch (err) {
    if (!res.headersSent) res.status(400).json({ error: err.message || "Could not approve that submission." });
  }
});

app.post("/api/admin/submissions/:id/reject", requireAdmin, async (req, res) => {
  const row = db.prepare("SELECT * FROM submissions WHERE id = ?").get(req.params.id);
  if (!row || row.status !== "pending") return res.status(404).json({ error: "Pending submission not found." });
  const reviewNote = cleanText(req.body && req.body.reviewNote, 400);
  db.prepare("UPDATE submissions SET status = 'rejected', review_note = ?, reviewed_at = ? WHERE id = ?").run(reviewNote, nowIso(), row.id);
  recordHistory(row.id, "rejected", `Rejected submission from ${row.submitted_by}`, reviewNote);
  if (!(await persistOrFail(res))) return;
  res.json({ ok: true });
});

app.post("/api/admin/people", requireAdmin, async (req, res) => {
  try {
    const body = req.body || {};
    const name = cleanText(body.name, 120);
    if (!name) throw new Error("Name is required.");
    const living = Boolean(body.living);
    const person = {
      id: slugName(name),
      name,
      living,
      birth: living ? "" : cleanText(body.birth, 40),
      death: living ? "" : cleanText(body.death, 40),
      birthPlace: living ? "" : cleanText(body.birthPlace, 120),
      deathPlace: living ? "" : cleanText(body.deathPlace, 120),
      notes: living ? "" : cleanText(body.notes, 800),
      branch: cleanText(body.branch, 40) || "barrile",
      generation: Number(body.generation) || 0,
      order: Number(body.order) || 0,
      rel: cleanText(body.rel, 160),
      likely: Boolean(body.likely),
      aliases: [],
    };
    insertPerson(person);
    if (body.connectedId && body.relationship) {
      const target = getPerson(body.connectedId);
      if (!target) throw new Error("Connected person was not found.");
      if (body.relationship === "spouse") addUnion(target.id, person.id);
      else if (body.relationship === "child") addLink(target.id, person.id);
      else if (body.relationship === "parent") addLink(person.id, target.id);
      else if (body.relationship === "sibling") {
        for (const parentId of parentIds(target.id)) addLink(parentId, person.id);
      }
    }
    recordHistory(null, "admin-add", `Added ${person.name}`, person.id);
    if (!(await persistOrFail(res))) return;
    res.status(201).json({ person: getPerson(person.id) });
  } catch (err) {
    if (!res.headersSent) res.status(400).json({ error: err.message });
  }
});

app.put("/api/admin/people/:id", requireAdmin, async (req, res) => {
  const current = getPerson(req.params.id);
  if (!current) return res.status(404).json({ error: "Person not found." });
  const body = req.body || {};
  const living = body.living === undefined ? current.living : Boolean(body.living);
  const updated = updatePerson(current.id, {
    name: body.name ? cleanText(body.name, 120) : current.name,
    living,
    birth: cleanText(body.birth, 40),
    death: cleanText(body.death, 40),
    birthPlace: cleanText(body.birthPlace, 120),
    deathPlace: cleanText(body.deathPlace, 120),
    notes: cleanText(body.notes, 800),
    branch: body.branch ? cleanText(body.branch, 40) : current.branch,
    generation: body.generation === undefined ? current.generation : Number(body.generation),
    rel: body.rel === undefined ? current.rel : cleanText(body.rel, 160),
    likely: body.likely === undefined ? current.likely : Boolean(body.likely),
  });
  recordHistory(null, "admin-edit", `Edited ${updated.name}`, updated.id);
  if (!(await persistOrFail(res))) return;
  res.json({ person: updated });
});

app.delete("/api/admin/people/:id", requireAdmin, async (req, res) => {
  const current = getPerson(req.params.id);
  if (!current) return res.status(404).json({ error: "Person not found." });
  db.exec("BEGIN");
  try {
    db.prepare("DELETE FROM links WHERE parent_id = ? OR child_id = ?").run(current.id, current.id);
    db.prepare("DELETE FROM unions WHERE partner_a = ? OR partner_b = ?").run(current.id, current.id);
    db.prepare("DELETE FROM people WHERE id = ?").run(current.id);
    recordHistory(null, "admin-remove", `Removed ${current.name}`, current.id);
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    return res.status(400).json({ error: "Could not remove that person." });
  }
  if (!(await persistOrFail(res))) return;
  res.json({ ok: true });
});

app.post("/api/admin/links", requireAdmin, async (req, res) => {
  const parentId = cleanText(req.body && req.body.parentId, 80);
  const childId = cleanText(req.body && req.body.childId, 80);
  if (!getPerson(parentId) || !getPerson(childId)) return res.status(400).json({ error: "Both people must already be on the tree." });
  addLink(parentId, childId, cleanText(req.body.kind, 20) || "birth", Boolean(req.body.likely));
  recordHistory(null, "admin-link", "Added a parent link", `${parentId} -> ${childId}`);
  if (!(await persistOrFail(res))) return;
  res.json({ ok: true });
});

app.use("/api/admin", (_req, res) => {
  res.status(401).json({ error: "Admin sign-in required." });
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "..", "public", "index.html"));
});

async function start() {
  await initializePersistence(db);
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Barrile family tree listening on port ${PORT}`);
  });
}

if (require.main === module) {
  start().catch((err) => {
    console.error("Could not start the family tree:", err.message);
    process.exit(1);
  });
}

module.exports = { app, start, db };
