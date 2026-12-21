const { execFileSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");

const BASE = process.env.BASE_URL || "http://127.0.0.1:3000";

function assert(cond, message) {
  if (!cond) throw new Error(message);
  console.log("ok:", message);
}

(async () => {
  const poster = await fetch(BASE + "/api/poster.pdf");
  const buf = Buffer.from(await poster.arrayBuffer());
  assert(poster.status === 200, "GET /api/poster.pdf returns HTTP 200");
  assert((poster.headers.get("content-type") || "").includes("application/pdf"), "poster Content-Type is application/pdf");
  assert(
    /attachment;\s*filename="Barrile-Family-Tree-11x17-Poster.pdf"/.test(poster.headers.get("content-disposition") || ""),
    "poster downloads as Barrile-Family-Tree-11x17-Poster.pdf"
  );
  assert(buf.slice(0, 5).toString() === "%PDF-", "poster starts with a valid PDF header");

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "poster-check-"));
  const pdfPath = path.join(dir, "poster.pdf");
  fs.writeFileSync(pdfPath, buf);

  const info = execFileSync("pdfinfo", [pdfPath], { encoding: "utf8" });
  assert(/Pages:\s+1/.test(info), "poster is exactly 1 page");
  assert(/Page size:\s+1224 x 792 pts/.test(info), "poster page size is 1224 x 792 pt (17 x 11 in)");

  const text = execFileSync("pdftotext", [pdfPath, "-"], { encoding: "utf8" });
  assert(text.includes("Vincenzo Barrile"), "poster contains Vincenzo Barrile");
  assert(text.includes("Maria"), "poster contains Maria");
  assert(text.includes("Tim Barrile"), "poster contains Tim Barrile");
  assert(text.includes("Glen Kenyon") || text.includes("Glen"), "poster contains Glen");
  assert(!/Glenn/.test(text), "Glen is not spelled with two N's");
  assert(text.includes("Barbara") && text.includes("Scott"), "Barbara and Scott are on the poster");
  assert(!/Philip & Ruth/.test(text), "old Philip & Ruth group box is absent");

  const tree = await fetch(BASE + "/api/tree").then((res) => res.json());
  const living = tree.people.filter((person) => person.living);
  for (const person of living) {
    assert(!person.birth && !person.death && !person.notes, `public tree hides dates for ${person.name}`);
  }

  const adminPass = process.env.ADMIN_PASSCODE || "";
  if (adminPass) {
    const login = await fetch(BASE + "/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ passcode: adminPass }),
    });
    const cookie = login.headers.get("set-cookie") || "";
    const adminTree = await fetch(BASE + "/api/admin/tree", { headers: { cookie } }).then((res) => res.json());
    for (const person of adminTree.people.filter((row) => row.living)) {
      if (person.birth) {
        assert(!text.includes(person.birth), `poster omits living birth date for ${person.name}`);
        const year = String(person.birth).match(/\d{4}/);
        if (year && person.id === "don-kenyon") {
          assert(!text.includes(year[0]), "poster omits Don Kenyon's living birth year");
        }
      }
      if (person.death) assert(!text.includes(person.death), `poster omits living death date for ${person.name}`);
      if (person.notes) assert(!text.includes(person.notes), `poster omits living notes for ${person.name}`);
    }
  } else {
    assert(!text.includes("30 Jun 1935") && !text.includes("1935"), "poster omits Don Kenyon's living birth year");
  }

  const pngBase = path.join(dir, "poster");
  execFileSync("pdftoppm", ["-png", "-r", "150", pdfPath, pngBase]);
  const pngPath = `${pngBase}-1.png`;
  assert(fs.existsSync(pngPath), "poster renders to a PNG for visual inspection");
  console.log("poster verification passed");
  console.log("png:", pngPath);
})().catch((err) => {
  console.error("poster verification failed:", err.message);
  process.exit(1);
});
