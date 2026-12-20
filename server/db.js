const fs = require("fs");
const path = require("path");
const { DatabaseSync } = require("node:sqlite");
const seed = require("../data/family");

const DATA_DIR = path.join(__dirname, "..", "data");
const DB_PATH = process.env.BARRILE_DB || path.join(DATA_DIR, "barrile.sqlite");

function openDb(options = {}) {
  const dbPath = options.path || DB_PATH;
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath);
  db.exec("PRAGMA foreign_keys = ON");
  db.exec("PRAGMA journal_mode = WAL");
  migrate(db);
  if (options.seed !== false) seedIfEmpty(db);
  return db;
}

function migrate(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS people (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      living INTEGER NOT NULL DEFAULT 0,
      birth TEXT NOT NULL DEFAULT '',
      death TEXT NOT NULL DEFAULT '',
      birth_place TEXT NOT NULL DEFAULT '',
      death_place TEXT NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT '',
      branch TEXT NOT NULL DEFAULT 'barrile',
      generation INTEGER NOT NULL DEFAULT 0,
      sort_order REAL NOT NULL DEFAULT 0,
      rel TEXT NOT NULL DEFAULT '',
      likely INTEGER NOT NULL DEFAULT 0,
      aliases TEXT NOT NULL DEFAULT '[]'
    );
    CREATE TABLE IF NOT EXISTS unions (
      id TEXT PRIMARY KEY,
      partner_a TEXT NOT NULL,
      partner_b TEXT NOT NULL,
      date TEXT NOT NULL DEFAULT '',
      place TEXT NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT '',
      likely INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS links (
      parent_id TEXT NOT NULL,
      child_id TEXT NOT NULL,
      union_id TEXT NOT NULL DEFAULT '',
      kind TEXT NOT NULL DEFAULT 'birth',
      likely INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (parent_id, child_id)
    );
    CREATE TABLE IF NOT EXISTS submissions (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      payload TEXT NOT NULL,
      submitted_by TEXT NOT NULL,
      note TEXT NOT NULL DEFAULT '',
      review_note TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      reviewed_at TEXT
    );
    CREATE TABLE IF NOT EXISTS history (
      id TEXT PRIMARY KEY,
      submission_id TEXT,
      action TEXT NOT NULL,
      summary TEXT NOT NULL,
      detail TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL
    );
  `);
}

function seedIfEmpty(db) {
  const count = db.prepare("SELECT COUNT(*) AS n FROM people").get().n;
  if (count > 0) return;
  const insertPerson = db.prepare(`
    INSERT INTO people (id, name, living, birth, death, birth_place, death_place, notes, branch, generation, sort_order, rel, likely, aliases)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertUnion = db.prepare(`
    INSERT INTO unions (id, partner_a, partner_b, date, place, notes, likely)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const insertLink = db.prepare(`
    INSERT INTO links (parent_id, child_id, union_id, kind, likely)
    VALUES (?, ?, ?, ?, ?)
  `);
  db.exec("BEGIN");
  try {
    for (const person of seed.people) {
      const living = person.living ? 1 : 0;
      insertPerson.run(
        person.id,
        person.name,
        living,
        living ? "" : person.birth || "",
        living ? "" : person.death || "",
        living ? "" : person.birthPlace || "",
        living ? "" : person.deathPlace || "",
        living ? "" : person.notes || "",
        person.branch,
        person.generation,
        person.order,
        person.rel || "",
        person.likely ? 1 : 0,
        JSON.stringify(person.aliases || [])
      );
    }
    for (const union of seed.unions) {
      insertUnion.run(union.id, union.a, union.b, union.date || "", union.place || "", union.notes || "", union.likely ? 1 : 0);
    }
    for (const link of seed.links) {
      insertLink.run(link.parent, link.child, link.union || "", link.kind || "birth", link.likely ? 1 : 0);
    }
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

function rowPerson(row) {
  return {
    id: row.id,
    name: row.name,
    living: Boolean(row.living),
    birth: row.birth,
    death: row.death,
    birthPlace: row.birth_place,
    deathPlace: row.death_place,
    notes: row.notes,
    branch: row.branch,
    generation: row.generation,
    order: row.sort_order,
    rel: row.rel,
    likely: Boolean(row.likely),
    aliases: JSON.parse(row.aliases || "[]"),
  };
}

function publicPerson(person) {
  const base = {
    id: person.id,
    name: person.name,
    living: person.living,
    branch: person.branch,
    generation: person.generation,
    order: person.order,
    rel: person.rel,
    likely: person.likely,
    aliases: person.aliases,
  };
  if (person.living) return base;
  return {
    ...base,
    birth: person.birth,
    death: person.death,
    birthPlace: person.birthPlace,
    deathPlace: person.deathPlace,
    notes: person.notes,
  };
}

function loadTree(db, { admin = false } = {}) {
  const people = db.prepare("SELECT * FROM people ORDER BY generation, sort_order, name").all().map(rowPerson);
  const livingIds = new Set(people.filter((p) => p.living).map((p) => p.id));
  const unions = db.prepare("SELECT * FROM unions").all().map((row) => {
    const union = {
      id: row.id,
      a: row.partner_a,
      b: row.partner_b,
      date: row.date,
      place: row.place,
      notes: row.notes,
      likely: Boolean(row.likely),
    };
    if (!admin && (livingIds.has(union.a) || livingIds.has(union.b))) {
      union.date = "";
      union.place = "";
      union.notes = "";
    }
    return union;
  });
  const links = db.prepare("SELECT * FROM links").all().map((row) => ({
    parent: row.parent_id,
    child: row.child_id,
    union: row.union_id,
    kind: row.kind,
    likely: Boolean(row.likely),
  }));
  return {
    people: admin ? people : people.map(publicPerson),
    unions,
    links,
  };
}

const PERSISTENT_TABLES = ["people", "unions", "links", "submissions", "history"];

function exportSnapshot(db) {
  const snapshot = { version: 1, savedAt: new Date().toISOString() };
  for (const table of PERSISTENT_TABLES) {
    snapshot[table] = db.prepare(`SELECT * FROM ${table}`).all();
  }
  return snapshot;
}

function restoreSnapshot(db, snapshot) {
  if (!snapshot || typeof snapshot !== "object") throw new Error("Snapshot is missing.");
  db.exec("BEGIN");
  try {
    db.exec("DELETE FROM links");
    db.exec("DELETE FROM unions");
    db.exec("DELETE FROM people");
    db.exec("DELETE FROM submissions");
    db.exec("DELETE FROM history");
    insertRows(db, "people", snapshot.people || [], [
      "id", "name", "living", "birth", "death", "birth_place", "death_place", "notes", "branch", "generation", "sort_order", "rel", "likely", "aliases",
    ]);
    insertRows(db, "unions", snapshot.unions || [], ["id", "partner_a", "partner_b", "date", "place", "notes", "likely"]);
    insertRows(db, "links", snapshot.links || [], ["parent_id", "child_id", "union_id", "kind", "likely"]);
    insertRows(db, "submissions", snapshot.submissions || [], [
      "id", "type", "status", "payload", "submitted_by", "note", "review_note", "created_at", "reviewed_at",
    ]);
    insertRows(db, "history", snapshot.history || [], ["id", "submission_id", "action", "summary", "detail", "created_at"]);
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

function insertRows(db, table, rows, columns) {
  if (!rows.length) return;
  const placeholders = columns.map(() => "?").join(", ");
  const stmt = db.prepare(`INSERT INTO ${table} (${columns.join(", ")}) VALUES (${placeholders})`);
  for (const row of rows) {
    stmt.run(...columns.map((column) => (row[column] === undefined ? null : row[column])));
  }
}

function rowKey(table, row) {
  if (table === "links") return `${row.parent_id}\0${row.child_id}`;
  return row.id;
}

function mergeTable(table, remoteRows, localRows, baseRows) {
  const remote = new Map((remoteRows || []).map((row) => [rowKey(table, row), row]));
  const local = new Map((localRows || []).map((row) => [rowKey(table, row), row]));
  const base = new Map((baseRows || []).map((row) => [rowKey(table, row), row]));
  const keys = new Set([...remote.keys(), ...local.keys(), ...base.keys()]);
  const merged = [];
  for (const key of keys) {
    const remoteRow = remote.get(key);
    const localRow = local.get(key);
    const baseRow = base.get(key);
    const localChanged = JSON.stringify(localRow || null) !== JSON.stringify(baseRow || null);
    const remoteChanged = JSON.stringify(remoteRow || null) !== JSON.stringify(baseRow || null);
    if (localChanged && !remoteChanged) {
      if (localRow) merged.push(localRow);
      continue;
    }
    if (!localChanged && remoteChanged) {
      if (remoteRow) merged.push(remoteRow);
      continue;
    }
    if (localChanged && remoteChanged) {
      const chosen = preferRow(table, localRow, remoteRow);
      if (chosen) merged.push(chosen);
      continue;
    }
    if (localRow) merged.push(localRow);
    else if (remoteRow) merged.push(remoteRow);
  }
  return merged;
}

function preferRow(table, localRow, remoteRow) {
  if (!localRow) return remoteRow;
  if (!remoteRow) return localRow;
  if (table === "submissions") {
    const localTime = Date.parse(localRow.reviewed_at || localRow.created_at || 0);
    const remoteTime = Date.parse(remoteRow.reviewed_at || remoteRow.created_at || 0);
    if (localRow.status !== "pending" && remoteRow.status === "pending") return localRow;
    if (remoteRow.status !== "pending" && localRow.status === "pending") return remoteRow;
    return remoteTime > localTime ? remoteRow : localRow;
  }
  return localRow;
}

function mergeSnapshots(remote, local, base) {
  const merged = { version: 1, savedAt: new Date().toISOString() };
  for (const table of PERSISTENT_TABLES) {
    merged[table] = mergeTable(table, remote && remote[table], local && local[table], base && base[table]);
  }
  return merged;
}

module.exports = {
  openDb,
  seedIfEmpty,
  loadTree,
  publicPerson,
  rowPerson,
  exportSnapshot,
  restoreSnapshot,
  mergeSnapshots,
  DB_PATH,
  PERSISTENT_TABLES,
};
