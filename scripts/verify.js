const BASE = process.env.BASE_URL || "http://127.0.0.1:3000";
const PASSCODE = process.env.ADMIN_PASSCODE || "";

async function req(path, options = {}) {
  const res = await fetch(BASE + path, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  const text = await res.text();
  let data = null;
  try { data = JSON.parse(text); } catch { data = text; }
  return { res, data };
}

function assert(cond, message) {
  if (!cond) throw new Error(message);
  console.log("ok:", message);
}

(async () => {
  const tree = await req("/api/tree");
  assert(tree.res.ok, "public tree loads");
  const people = tree.data.people;
  assert(people.length > 250, `tree has ${people.length} people`);
  const names = people.map((p) => p.name).join(" | ");
  assert(names.includes("Vincenzo Barrile"), "Vincenzo is on the tree");
  assert(names.includes("Scott"), "Scott is on the tree");
  assert(people.some((p) => p.name === "Glen Kenyon"), "Glen is spelled with one N");
  assert(!people.some((p) => /Philip & Ruth/i.test(p.name)), "old Philip & Ruth group box is absent");

  const living = people.filter((p) => p.living);
  assert(living.length > 50, "living people are present");
  for (const person of living) {
    assert(!person.birth && !person.death && !person.notes && !person.birthPlace && !person.deathPlace, `living privacy holds for ${person.name}`);
  }
  const tim = people.find((p) => p.id === "tim");
  assert(tim && tim.living && !tim.birth, "Tim is living and has no dates");
  const don = people.find((p) => p.id === "don-kenyon");
  assert(don && don.living && !don.birth, "Don Kenyon's birth year is hidden");
  const philip = people.find((p) => p.id === "philip-barrile");
  assert(philip && philip.death && philip.birth, "deceased Philip keeps dates");

  const home = await fetch(BASE + "/");
  const homeHtml = await home.text();
  assert(home.ok && homeHtml.includes("11×17 Poster PDF"), "homepage has the 11x17 poster button");
  assert(homeHtml.includes("Old Sicily Records (16)"), "homepage has the Sicily records button");
  assert(homeHtml.includes('name="robots" content="noindex, nofollow"'), "homepage stays noindex");

  const notes = await req("/api/notes");
  assert(notes.res.ok && Array.isArray(notes.data.records) && notes.data.records.length === 16, "notes include 16 Sicily records");
  for (const record of notes.data.records) {
    const img = await fetch(BASE + record.src);
    assert(img.ok && (img.headers.get("content-type") || "").includes("image/png"), `record image is served: ${record.file}`);
  }

  const poster = await fetch(BASE + "/api/poster.pdf");
  const posterBuf = Buffer.from(await poster.arrayBuffer());
  assert(poster.status === 200, "poster PDF returns HTTP 200");
  assert((poster.headers.get("content-type") || "").includes("application/pdf"), "poster PDF content type is application/pdf");
  assert(/attachment;\s*filename="Barrile-Family-Tree-11x17-Poster.pdf"/.test(poster.headers.get("content-disposition") || ""), "poster PDF downloads as an attachment");
  assert(posterBuf.slice(0, 5).toString() === "%PDF-", "poster PDF has a valid PDF header");
  const preview = await fetch(BASE + "/api/poster.pdf?preview=1");
  assert(preview.ok && /inline;/.test(preview.headers.get("content-disposition") || ""), "poster preview can open inline");

  const before = people.length;
  const submit = await req("/api/submissions", {
    method: "POST",
    body: JSON.stringify({
      type: "add",
      connectedId: "tim",
      relationship: "child",
      fullName: "Verify Child Example",
      living: true,
      birthYear: "2020",
      sourceNote: "should be dropped",
      submittedBy: "Verifier",
      note: "verification submission",
    }),
  });
  assert(submit.res.status === 201, "public submission accepted");
  assert(submit.data.message === "Submitted for Tim's review", "confirmation message is shown");
  const afterSubmit = await req("/api/tree");
  assert(afterSubmit.data.people.length === before, "pending submission does not change the live tree");
  assert(!afterSubmit.data.people.some((p) => p.name === "Verify Child Example"), "proposed person is not live yet");

  const unauth = await req("/api/admin/submissions");
  assert(unauth.res.status === 401, "unauthenticated admin queue returns 401");
  const unauthExport = await req("/api/admin/export");
  assert(unauthExport.res.status === 401, "unauthenticated export returns 401");

  if (!PASSCODE) throw new Error("ADMIN_PASSCODE is required for the approval check");
  const login = await req("/api/admin/login", { method: "POST", body: JSON.stringify({ passcode: PASSCODE }) });
  assert(login.res.ok, "admin passcode unlocks the session");
  const cookie = login.res.headers.get("set-cookie");
  assert(cookie && /HttpOnly/i.test(cookie), "admin session cookie is HttpOnly");

  const pending = await req("/api/admin/submissions?status=pending", { headers: { cookie } });
  const item = pending.data.submissions.find((s) => s.payload.fullName === "Verify Child Example");
  assert(item, "submission is in the pending queue");
  assert(item.payload.birthYear === "", "living submission dropped the birth year");

  const approved = await req(`/api/admin/submissions/${item.id}/approve`, {
    method: "POST",
    headers: { cookie },
    body: JSON.stringify({}),
  });
  assert(approved.res.ok, "approval succeeds");
  const live = await req("/api/tree");
  const added = live.data.people.find((p) => p.name === "Verify Child Example");
  assert(added && added.living && !added.birth, "approved living person appears with name only");
  assert(live.data.links.some((l) => l.child === added.id && l.parent === "tim"), "approved child is linked to Tim");

  const updatedPoster = await fetch(BASE + "/api/poster.pdf");
  const updatedBuf = Buffer.from(await updatedPoster.arrayBuffer());
  const fs = require("fs");
  const os = require("os");
  const path = require("path");
  const { execFileSync } = require("child_process");
  const pdfPath = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "poster-verify-")), "poster.pdf");
  fs.writeFileSync(pdfPath, updatedBuf);
  const info = execFileSync("pdfinfo", [pdfPath], { encoding: "utf8" });
  assert(/Pages:\s+1/.test(info), "updated poster is still exactly 1 page");
  assert(/Page size:\s+1224 x 792 pts/.test(info), "updated poster stays 17x11 inches");
  const text = execFileSync("pdftotext", [pdfPath, "-"], { encoding: "utf8" }).replace(/\s+/g, " ");
  assert(text.includes("Verify Child Example"), "newly approved child appears on the poster");

  console.log("verification passed");
})().catch((err) => {
  console.error("verification failed:", err.message);
  process.exit(1);
});
