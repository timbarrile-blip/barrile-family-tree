const fs = require("fs");
const path = require("path");
const PDFDocument = require("pdfkit");
const seed = require("../data/family");

const PW = 1224;
const PH = 792;
const INK = "#1f2a37";
const LINE = "#6b7280";
const MUTED = "#4b5563";
const SEED_IDS = new Set(seed.people.map((person) => person.id));
const ANCESTOR_IDS = [
  "pasquale-vitale", "giulia-virruso", "giuseppe-corvo", "emma-corvo",
  "filippo-bonaffino", "giovanna-palazzino", "santo-la-rocca", "caterina-buga",
  "biagio-salvaggio-6", "giovanna-di-calogero", "pietro-marotta", "palma-guarneccia",
  "felice-costa", "anna-vasapolli", "giuseppe-romano", "maria-marotta",
  "michele-virruso", "vittoria-di-blasi", "rocco-russo", "anna-maria-castronovo",
  "pietro-barrile", "angela-bartolo", "antonio-lavore", "domiana-pergola",
  "rocco-vitale", "cecilia-corvo", "nunzio-bonaffini", "rosa-la-rocca",
  "antonino-salvaggio-5", "lucia-marotta", "calogero-cara", "vincenza-santagiacomo",
  "gaetano-costa", "calogera-romano", "pasquale-virruso", "stefana-russo",
  "raffaele-barrile", "francesca-pititto", "giacomo-barrile", "lucia-blasi",
  "giuseppe-barrile", "lucia-lavore", "giuseppe-vitale", "grazia-bonaffini",
  "biagio-salvaggio-4", "maria-calogera-cara", "liborio-costa", "concetta-virruso",
  "pietro-barrile-nephew", "antonino-barrile-nephew", "calogero-barrile-nephew",
  "salvatore-barrile-3", "rosa-vitale", "antonino-salvaggio-3", "calogera-costa",
  "concetta-salvaggio", "giuseppe-costa", "filippa-salvaggio", "stefana-salvaggio",
  "liborio-salvaggio", "biagio-salvaggio-sib", "maria-messina",
];

const FONT_REG = path.join(__dirname, "fonts", "BarlowCondensed-Regular.ttf");
const FONT_SEMI = path.join(__dirname, "fonts", "BarlowCondensed-SemiBold.ttf");
const FONT_BOLD = path.join(__dirname, "fonts", "BarlowCondensed-Bold.ttf");

const LABELS = [
  "6x-great-grandparents",
  "5x-great-grandparents",
  "4x-great-grandparents",
  "3x-great-grandparents",
  "2x-great-grandparents",
  "Great-grandparents",
  "Grandparents",
  "Parents",
  "Tim's generation",
  "Next generation",
];

const FILL = {
  barrile: "#dbeafe",
  ancestors: "#dbeafe",
  salvaggio: "#dcfce7",
  brooks: "#dcfce7",
  kenyon: "#fef3c7",
  philipw: "#e0e7ff",
  salvatore: "#dbeafe",
  lacava: "#fce7f3",
  anthony: "#ede9fe",
  joseph: "#e0f2fe",
  vinci: "#ffedd5",
  bill: "#fce7f3",
  extra: "#f3f4f6",
};

const STROKE = {
  barrile: "#60a5fa",
  ancestors: "#60a5fa",
  salvaggio: "#86b891",
  brooks: "#86b891",
  kenyon: "#d4a017",
  philipw: "#818cf8",
  salvatore: "#60a5fa",
  lacava: "#f472b6",
  anthony: "#a78bfa",
  joseph: "#38bdf8",
  vinci: "#fb923c",
  bill: "#f472b6",
  extra: "#9ca3af",
};

function yearOnly(value) {
  const match = String(value || "").match(/\d{4}/);
  return match ? match[0] : "";
}

function years(person) {
  if (!person || person.living) return "";
  const birth = yearOnly(person.birth);
  const death = yearOnly(person.death);
  if (birth && death) return `${birth}–${death}`;
  if (birth) return `b. ${birth}`;
  if (death) return `d. ${death}`;
  return "";
}

function star(person) {
  return person && person.likely ? "*" : "";
}

function shortName(person) {
  if (!person) return "";
  return `${person.name}${star(person)}`;
}

function compactName(person) {
  if (!person) return "";
  const raw = String(person.name || "").replace(/["“”]/g, "").trim();
  const nick = String(person.name || "").match(/"([^"]+)"|“([^”]+)”/);
  if (nick) return `${nick[1] || nick[2]}${star(person)}`;
  const parts = raw.split(/\s+/).filter((part) => !/^\(.*\)$/.test(part));
  if (parts.length <= 2) return `${parts.join(" ")}${star(person)}`;
  return `${parts[0]}${star(person)}`;
}

function createMeasurer() {
  const doc = new PDFDocument({ size: [PW, PH], margin: 0, autoFirstPage: true });
  if (fs.existsSync(FONT_REG)) doc.registerFont("Barlow", FONT_REG);
  if (fs.existsSync(FONT_SEMI)) doc.registerFont("Barlow-Semibold", FONT_SEMI);
  if (fs.existsSync(FONT_BOLD)) doc.registerFont("Barlow-Bold", FONT_BOLD);
  return doc;
}

function fontName(bold, heavy) {
  if (heavy && fs.existsSync(FONT_BOLD)) return "Barlow-Bold";
  if (bold && fs.existsSync(FONT_SEMI)) return "Barlow-Semibold";
  if (fs.existsSync(FONT_REG)) return "Barlow";
  return bold || heavy ? "Helvetica-Bold" : "Helvetica";
}

function textWidth(doc, text, size, bold, heavy) {
  doc.font(fontName(bold, heavy)).fontSize(size);
  return doc.widthOfString(String(text || ""));
}

function wrapWords(doc, text, size, bold, maxWidth) {
  const words = String(text || "").split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const lines = [];
  let cur = "";
  for (const word of words) {
    const next = cur ? `${cur} ${word}` : word;
    if (cur && textWidth(doc, next, size, bold) > maxWidth) {
      lines.push(cur);
      cur = word;
    } else {
      cur = next;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function stackedName(doc, name, size, bold, maxWidth) {
  const clean = String(name || "").trim();
  if (!clean) return [];
  if (textWidth(doc, clean, size, bold) <= maxWidth) return [clean];
  return wrapWords(doc, clean, size, bold, maxWidth);
}

class Box {
  constructor(opts) {
    this.key = opts.key;
    this.row = opts.row;
    this.lines = opts.lines || [];
    this.color = opts.color || "barrile";
    this.outline = Boolean(opts.outline);
    this.dashed = Boolean(opts.dashed);
    this.kids = [];
    this.parent = null;
    this.x = 0;
    this.cx = 0;
    this.w = 0;
    this.h = 0;
    this.fs = opts.fs || 7.4;
    this.top = 0;
    this.people = opts.people || [];
  }
}

function indexTree(tree) {
  const byId = new Map(tree.people.map((person) => [person.id, person]));
  const spouses = new Map();
  const children = new Map();
  const parents = new Map();
  const childLinks = new Map();
  for (const person of tree.people) {
    spouses.set(person.id, []);
    children.set(person.id, []);
    parents.set(person.id, []);
    childLinks.set(person.id, []);
  }
  for (const union of tree.unions) {
    if (spouses.has(union.a) && byId.has(union.b)) spouses.get(union.a).push(union.b);
    if (spouses.has(union.b) && byId.has(union.a)) spouses.get(union.b).push(union.a);
  }
  for (const link of tree.links) {
    if (!byId.has(link.parent) || !byId.has(link.child)) continue;
    children.get(link.parent).push(link.child);
    parents.get(link.child).push(link.parent);
    childLinks.get(link.child).push(link);
  }
  return { byId, spouses, children, parents, childLinks };
}

function sharedChildren(index, a, b) {
  const kidsA = new Set(index.children.get(a) || []);
  return (index.children.get(b) || []).filter((id) => kidsA.has(id)).length;
}

function preferredSpouse(index, personId, used) {
  const options = (index.spouses.get(personId) || [])
    .filter((id) => !used.has(id) && index.byId.has(id))
    .map((id) => index.byId.get(id));
  if (!options.length) return null;
  options.sort((a, b) => {
    const childDiff = sharedChildren(index, personId, b.id) - sharedChildren(index, personId, a.id);
    if (childDiff) return childDiff;
    return (a.order || 0) - (b.order || 0);
  });
  return options[0];
}

function householdChildren(index, person, spouse) {
  const ids = [];
  const seen = new Set();
  for (const parentId of [person.id, spouse && spouse.id].filter(Boolean)) {
    for (const childId of index.children.get(parentId) || []) {
      if (seen.has(childId) || !index.byId.has(childId)) continue;
      seen.add(childId);
      ids.push(childId);
    }
  }
  ids.sort((a, b) => (index.byId.get(a).order || 0) - (index.byId.get(b).order || 0) || a.localeCompare(b));
  return ids;
}

function isStepChild(index, childId, person, spouse) {
  const household = new Set([person.id, spouse && spouse.id].filter(Boolean));
  const links = (index.childLinks.get(childId) || []).filter((link) => household.has(link.parent));
  return links.length > 0 && links.every((link) => link.kind === "step");
}

function descendantLines(doc, person, spouse, extras, fs, maxWidth, compact) {
  const lines = [];
  const add = (text, bold) => {
    for (const part of stackedName(doc, text, fs + (bold ? 0.3 : 0), bold, maxWidth)) {
      lines.push({ text: part, bold });
    }
  };
  add(compact ? compactName(person) : shortName(person), true);
  const personYears = years(person);
  if (personYears) add(personYears, false);
  if (person.rowNote) add(person.rowNote, false);
  if (spouse) {
    add(`& ${compact ? compactName(spouse) : shortName(spouse)}`, false);
    const spouseYears = years(spouse);
    if (spouseYears) add(spouseYears, false);
  }
  for (const extra of extras || []) add(extra, false);
  return lines;
}

function measureBox(doc, box, padX, padY, lhf) {
  const widest = Math.max(8, ...box.lines.map((line) => textWidth(doc, line.text, box.fs + (line.bold ? 0.3 : 0), line.bold)));
  box.w = widest + 2 * padX;
  box.h = Math.max(box.fs * lhf, box.lines.length * box.fs * lhf) + 2 * padY;
}

function collect(node, out) {
  out.push(node);
  for (const kid of node.kids) collect(kid, out);
}

function contourLayout(node, gapSib, gapGrp) {
  for (const kid of node.kids) contourLayout(kid, gapSib, gapGrp);
  if (!node.kids.length) {
    node.contour = [[-node.w / 2, node.w / 2]];
    node.off = [];
    return;
  }
  const acc = [];
  const offs = [];
  for (const kid of node.kids) {
    let off = 0;
    if (acc.length) {
      off = -1e9;
      for (let d = 0; d < Math.min(acc.length, kid.contour.length); d++) {
        off = Math.max(off, acc[d][1] + (d === 0 ? gapSib : gapGrp) - kid.contour[d][0]);
      }
    }
    offs.push(off);
    for (let d = 0; d < kid.contour.length; d++) {
      const left = kid.contour[d][0] + off;
      const right = kid.contour[d][1] + off;
      if (d < acc.length) acc[d] = [Math.min(acc[d][0], left), Math.max(acc[d][1], right)];
      else acc.push([left, right]);
    }
  }
  const center = (offs[0] + offs[offs.length - 1]) / 2;
  node.off = offs.map((off) => off - center);
  node.contour = [[-node.w / 2, node.w / 2], ...acc.map(([left, right]) => [left - center, right - center])];
}

function contourPlace(node, x) {
  node.x = x;
  node.kids.forEach((kid, i) => contourPlace(kid, x + node.off[i]));
}

function pav(values, weights) {
  const blocks = [];
  for (let i = 0; i < values.length; i++) {
    blocks.push([values[i], weights[i], 1]);
    while (blocks.length > 1 && blocks[blocks.length - 2][0] > blocks[blocks.length - 1][0]) {
      const [v2, w2, c2] = blocks.pop();
      const [v1, w1, c1] = blocks.pop();
      blocks.push([(v1 * w1 + v2 * w2) / (w1 + w2), w1 + w2, c1 + c2]);
    }
  }
  const out = [];
  for (const [value, , count] of blocks) {
    for (let i = 0; i < count; i++) out.push(value);
  }
  return out;
}

function solveRow(list, left, right, gapSib, gapGrp) {
  if (!list.length) return;
  const prefix = [0];
  for (let i = 1; i < list.length; i++) {
    const gap = list[i].parent === list[i - 1].parent ? gapSib : gapGrp;
    prefix.push(prefix[i - 1] + (list[i - 1].w + list[i].w) / 2 + gap);
  }
  const targets = [];
  const weights = [];
  for (const node of list) {
    const neighbors = node.kids.map((kid) => kid.x);
    if (node.parent) neighbors.push(node.parent.x);
    if (!neighbors.length) neighbors.push(node.x);
    targets.push(neighbors.reduce((sum, value) => sum + value, 0) / neighbors.length - prefix[targets.length]);
    weights.push(neighbors.length);
  }
  const fitted = pav(targets, weights);
  const lo = left + list[0].w / 2;
  const hi = right - list[list.length - 1].w / 2 - prefix[prefix.length - 1];
  const clamped = fitted.map((value) => Math.min(Math.max(value, lo), Math.max(lo, hi)));
  list.forEach((node, i) => {
    node.x = clamped[i] + prefix[i];
  });
}

function pullRow(list, left, right, gapSib, gapGrp) {
  for (let i = 0; i < list.length; i++) {
    const node = list[i];
    if (!node.kids.length) continue;
    const target = (node.kids[0].x + node.kids[node.kids.length - 1].x) / 2;
    let lo = left + node.w / 2;
    let hi = right - node.w / 2;
    if (i > 0) {
      const gap = node.parent === list[i - 1].parent ? gapSib : gapGrp;
      lo = list[i - 1].x + (list[i - 1].w + node.w) / 2 + gap;
    }
    if (i < list.length - 1) {
      const gap = list[i + 1].parent === node.parent ? gapSib : gapGrp;
      hi = list[i + 1].x - (list[i + 1].w + node.w) / 2 - gap;
    }
    if (lo <= hi) node.x = Math.min(Math.max(target, lo), hi);
  }
}

function separateRow(list, left, right, gap) {
  if (!list.length) return;
  list.sort((a, b) => a.x - b.x);
  for (let i = 1; i < list.length; i++) {
    const minX = list[i - 1].x + (list[i - 1].w + list[i].w) / 2 + gap;
    if (list[i].x < minX) list[i].x = minX;
  }
  const overflow = list[list.length - 1].x + list[list.length - 1].w / 2 - right;
  if (overflow > 0) {
    for (const node of list) node.x -= overflow;
  }
  const underflow = left - (list[0].x - list[0].w / 2);
  if (underflow > 0) {
    for (const node of list) node.x += underflow;
  }
  for (let i = 1; i < list.length; i++) {
    const minX = list[i - 1].x + (list[i - 1].w + list[i].w) / 2 + gap;
    if (list[i].x < minX) list[i].x = minX;
  }
}

function nameOf(index, id, fallback) {
  const person = index.byId.get(id);
  if (!person) return fallback || "";
  const likely = person.likely ? "*" : "";
  return `${person.name}${likely}`;
}

function ancestorBoxes(doc, index, fs) {
  const n = (id, fallback) => nameOf(index, id, fallback);
  const boxes = [];
  const add = (key, row, color, segs, outline) => {
    const lines = [];
    segs.forEach((seg, i) => {
      wrapWords(doc, seg, fs, i === 0, 118).forEach((text) => lines.push({ text, bold: i === 0 }));
    });
    const box = new Box({ key, row, color, lines, outline, fs });
    measureBox(doc, box, 4.2, 2.2, 1.16);
    boxes.push(box);
    return box;
  };

  add("vt", 0, "barrile", [
    "Vitale · m. 29 Apr 1794",
    `${n("pasquale-vitale")} & ${n("giulia-virruso")}`,
    `${n("giuseppe-corvo")} & ${n("emma-corvo", "Emma")}`,
  ]);
  add("nb", 0, "barrile", [
    "Bonaffini · m. Jan 1808",
    `late ${n("filippo-bonaffino")} & late ${n("giovanna-palazzino")}`,
    `${n("santo-la-rocca")} & late ${n("caterina-buga")}`,
  ]);
  add("s6", 0, "salvaggio", [
    "Salvaggio · m. 3 Aug 1810",
    `${n("biagio-salvaggio-6")} & ${n("giovanna-di-calogero")}`,
    `late ${n("pietro-marotta")} & ${n("palma-guarneccia")}`,
  ]);
  add("c6", 0, "salvaggio", [
    "Costa · m. Oct 1812",
    `${n("felice-costa")} & ${n("anna-vasapolli")}`,
    `${n("giuseppe-romano")} & ${n("maria-marotta")}`,
  ]);
  add("v6", 0, "salvaggio", [
    "Virruso · m. 4 Jun 1831",
    `late ${n("michele-virruso")} & ${n("vittoria-di-blasi")}`,
    `late ${n("rocco-russo")} & ${n("anna-maria-castronovo")}`,
  ]);
  add("p5", 1, "barrile", [
    `${n("pietro-barrile")} & ${n("angela-bartolo")}`,
    `${n("antonio-lavore")} & ${n("domiana-pergola")}`,
  ]);
  add("r5", 1, "barrile", [
    `${n("rocco-vitale")} & late ${n("cecilia-corvo")}`,
    `${n("nunzio-bonaffini")} & ${n("rosa-la-rocca")}`,
  ]);
  add("s5", 1, "salvaggio", [
    `late ${n("antonino-salvaggio-5")} & ${n("lucia-marotta")}`,
    `late ${n("calogero-cara")} & ${n("vincenza-santagiacomo")}`,
  ]);
  add("c5", 1, "salvaggio", [
    `${n("gaetano-costa")} & ${n("calogera-romano")}`,
    `${n("pasquale-virruso")} & ${n("stefana-russo")}`,
  ]);
  add("raf", 2, "barrile", [
    `${n("raffaele-barrile")} &`,
    n("francesca-pititto"),
    "m. 1 Dec 1787 · brother",
  ]);
  add("gia", 2, "barrile", [
    `${n("giacomo-barrile")} &`,
    n("lucia-blasi"),
    "m. 30 May 1795 · brother",
  ]);
  add("gb4", 2, "barrile", [
    `${n("giuseppe-barrile")} (m. 1811)`,
    `& ${n("lucia-lavore")}`,
  ]);
  add("gv4", 2, "barrile", [
    `${n("giuseppe-vitale")} (m. 1833)`,
    `& ${n("grazia-bonaffini")}`,
  ]);
  add("bs4", 2, "salvaggio", [
    `${n("biagio-salvaggio-4")} (m. 1848)`,
    `& ${n("maria-calogera-cara")}`,
  ]);
  add("lc4", 2, "salvaggio", [
    `${n("liborio-costa")} (m. 1860)`,
    `& ${n("concetta-virruso")}`,
  ]);
  add("sons", 3, "barrile", [
    "Raffaele's sons",
    `${n("pietro-barrile-nephew", "Pietro")} · m. 1817`,
    `${n("antonino-barrile-nephew", "Antonino")} · m. 1820`,
    `${n("calogero-barrile-nephew", "Calogero")} · m. 1824`,
  ]);
  add("sr3", 3, "barrile", [
    `${n("salvatore-barrile-3")} & ${n("rosa-vitale")}`,
    "m. 20 Mar 1869 · Tim's 3x-great-grandparents",
  ]);
  add("ac3", 3, "salvaggio", [
    `${n("antonino-salvaggio-3")} & ${n("calogera-costa")}`,
    "m. 11 Apr 1880 · Tim's 3x-great-grandparents",
  ]);

  const siblingIds = [
    "concetta-salvaggio",
    "filippa-salvaggio",
    "stefana-salvaggio",
    "liborio-salvaggio",
    "biagio-salvaggio-sib",
  ];
  const siblingLines = ["Maria's brothers and sisters"];
  for (const id of siblingIds) {
    const person = index.byId.get(id);
    if (!person) continue;
    if (id === "concetta-salvaggio") siblingLines.push("Concetta (c.1888–1916) · m. Giuseppe Costa 1904");
    else if (id === "filippa-salvaggio") siblingLines.push("Filippa (baptized 1889)");
    else if (id === "stefana-salvaggio") siblingLines.push("Stefana (baptized 1894)");
    else if (id === "liborio-salvaggio") siblingLines.push("Liborio (c.1894–1895, infant)");
    else if (id === "biagio-salvaggio-sib") siblingLines.push("Biagio · m. Maria Messina 1918");
    else siblingLines.push(person.name);
  }
  add("sib", 4, "salvaggio", siblingLines, true);
  return boxes;
}

function buildDescendants(doc, index, fontScale) {
  const vincenzo = index.byId.get("vincenzo-barrile");
  if (!vincenzo) throw new Error("Vincenzo Barrile is missing from the tree.");
  const used = new Set();
  const placed = new Set();

  function rowFor(person) {
    return Math.max(0, Math.min(12, (person.generation || 0) - (vincenzo.generation || -4) + 4));
  }

  function makeHousehold(personId, parentBox) {
    const person = index.byId.get(personId);
    if (!person || used.has(personId)) return null;
    used.add(personId);
    placed.add(personId);
    const spouse = preferredSpouse(index, personId, used);
    if (spouse) {
      used.add(spouse.id);
      placed.add(spouse.id);
    }
    const row = Math.max(parentBox ? parentBox.row + 1 : 4, rowFor(person));
    const extras = [];
    if (parentBox && isStepChild(index, personId, parentBox.person, parentBox.spouse)) extras.push("(step-child)");
    if (person.id === "richard-jr-infant") extras.push("(died as an infant)");
    if (person.id === "philip-w-son") extras.push("a son, Philip, died before him");
    const fsBase = [7.4, 7.4, 7.4, 7.4, 9.0, 7.6, 7.2, 7.0, 6.8, 6.6, 6.4, 6.2, 6.0][Math.min(row, 12)];
    const fs = Math.max(5.4, fsBase * fontScale);
    const maxWidth = row <= 5 ? 86 : row === 6 ? 58 : row === 7 ? 50 : 46;
    const lines = descendantLines(doc, person, spouse, extras, fs, maxWidth * fontScale, row === 8);
    if (person.id === "vincenzo-barrile") {
      lines.length = 0;
      lines.push({ text: shortName(person), bold: true });
      if (!person.living) {
        const birth = yearOnly(person.birth);
        const place = person.birthPlace ? `, ${person.birthPlace}` : "";
        if (birth) lines.push({ text: `b. ${birth}${place}`, bold: false });
      }
      if (spouse) {
        lines.push({ text: `& Maria C. (Salvaggio) Barrile${star(spouse)}`, bold: false });
        if (!spouse.living) {
          const birth = yearOnly(spouse.birth);
          if (birth) lines.push({ text: `b. ${birth}`, bold: false });
        }
      }
    }
    const box = new Box({
      key: person.id,
      row,
      color: person.branch || "barrile",
      lines,
      fs,
      dashed: Boolean(person.likely),
      people: [person, spouse].filter(Boolean),
    });
    box.person = person;
    box.spouse = spouse;
    measureBox(doc, box, row <= 5 ? 3.6 : 2.4, 1.8, 1.15);
    const kids = householdChildren(index, person, spouse);
    for (const childId of kids) {
      const child = makeHousehold(childId, box);
      if (child) {
        child.parent = box;
        box.kids.push(child);
      }
    }
    return box;
  }

  const root = makeHousehold("vincenzo-barrile", null);
  return { root, placed, used };
}

function attachExtras(doc, index, root, placed, fontScale) {
  const extras = [];
  const vincenzo = index.byId.get("vincenzo-barrile");
  for (const person of index.byId.values()) {
    if (placed.has(person.id)) continue;
    const parentIds = index.parents.get(person.id) || [];
    const spouseIds = index.spouses.get(person.id) || [];
    const linkedToPlaced = parentIds.some((id) => placed.has(id)) || spouseIds.some((id) => placed.has(id));
    const isNew = !SEED_IDS.has(person.id);
    if (!isNew && !linkedToPlaced) continue;
    if (!isNew && person.generation < -4) continue;
    const spouse = preferredSpouse(index, person.id, placed);
    placed.add(person.id);
    if (spouse) placed.add(spouse.id);
    const row = Math.max(0, Math.min(12, (person.generation || 0) - ((vincenzo && vincenzo.generation) || -4) + 4));
    const fs = Math.max(5.4, 6.8 * fontScale);
    const extrasNotes = [];
    const lines = descendantLines(doc, person, spouse, extrasNotes, fs, 70, row === 8);
    const box = new Box({
      key: person.id,
      row,
      color: person.branch || "extra",
      lines,
      fs,
      people: [person, spouse].filter(Boolean),
    });
    measureBox(doc, box, 2.6, 1.8, 1.15);
    extras.push(box);
    const parentBox = findBox(root, parentIds.find((id) => placed.has(id)));
    if (parentBox && row === parentBox.row + 1) {
      box.parent = parentBox;
      parentBox.kids.push(box);
    }
  }
  return extras;
}

function findBox(node, personId) {
  if (!node || !personId) return null;
  if (node.people && node.people.some((person) => person.id === personId)) return node;
  if (node.key === personId) return node;
  for (const kid of node.kids) {
    const found = findBox(kid, personId);
    if (found) return found;
  }
  return null;
}

function layoutPoster(tree) {
  const measurer = createMeasurer();
  const index = indexTree(tree);
  let fontScale = 1;
  let layout = null;
  for (let attempt = 0; attempt < 8; attempt++) {
    layout = layoutOnce(measurer, index, fontScale);
    const overflow = layout.boxes.some((box) => box.cx - box.w / 2 < 18 || box.cx + box.w / 2 > PW - 10);
    const collide = rowsCollide(layout.boxes);
    if (!overflow && !collide) break;
    fontScale *= 0.92;
  }
  measurer.end();
  return layout;
}

function rowsCollide(boxes) {
  const rows = new Map();
  for (const box of boxes) {
    if (!rows.has(box.row)) rows.set(box.row, []);
    rows.get(box.row).push(box);
  }
  for (const list of rows.values()) {
    list.sort((a, b) => a.cx - b.cx);
    for (let i = 1; i < list.length; i++) {
      if (list[i].cx - list[i].w / 2 < list[i - 1].cx + list[i - 1].w / 2 + 0.4) return true;
    }
  }
  return false;
}

function layoutOnce(doc, index, fontScale) {
  const { root, placed } = buildDescendants(doc, index, fontScale);
  const ancestors = ancestorBoxes(doc, index, Math.max(6.2, 7.2 * fontScale));
  for (const id of ANCESTOR_IDS) placed.add(id);
  const extras = attachExtras(doc, index, root, placed, fontScale);
  const descendantBoxes = [];
  collect(root, descendantBoxes);

  const gapSib = 1.1 * fontScale;
  const gapGrp = 2.4 * fontScale;
  const left = 22;
  const right = PW - 10;

  contourLayout(root, gapSib, gapGrp);
  contourPlace(root, PW / 2);

  const rows = new Map();
  const addRow = (box) => {
    if (!rows.has(box.row)) rows.set(box.row, []);
    rows.get(box.row).push(box);
  };
  descendantBoxes.forEach(addRow);

  const maxRow = Math.max(9, ...descendantBoxes.map((box) => box.row), ...extras.map((box) => box.row));
  for (let iter = 0; iter < 80; iter++) {
    for (let row = maxRow; row >= 5; row--) {
      if (rows.get(row)) solveRow(rows.get(row), left, right, gapSib, gapGrp);
    }
    for (let row = 5; row <= maxRow; row++) {
      if (rows.get(row)) solveRow(rows.get(row), left, right, gapSib, gapGrp);
    }
  }
  for (let round = 0; round < 4; round++) {
    for (let row = maxRow - 1; row >= 4; row--) {
      if (rows.get(row)) pullRow(rows.get(row), left, right, gapSib, gapGrp);
    }
  }

  const dx = {
    vt: -215, nb: -95, s6: 45, c6: 215, v6: 335,
    p5: -380, r5: -155, s5: 45, c5: 275,
    raf: -490, gia: -380, gb4: -270, gv4: -155, bs4: 45, lc4: 275,
    sons: -490, sr3: -212, ac3: 160, sib: 170,
  };
  for (const box of ancestors) {
    box.x = root.x + (dx[box.key] || 0);
    addRow(box);
  }
  for (const box of extras) {
    if (!rows.get(box.row) || !rows.get(box.row).includes(box)) {
      box.x = right - box.w / 2;
      addRow(box);
    }
  }

  const all = [...descendantBoxes, ...ancestors, ...extras.filter((box) => !descendantBoxes.includes(box))];
  for (const [row, list] of rows) {
    if (row <= 4) separateRow(list, left, right, 3.2);
    else separateRow(list, left, right, gapSib);
  }

  let xmin = Math.min(...all.map((box) => box.x - box.w / 2));
  let xmax = Math.max(...all.map((box) => box.x + box.w / 2));
  const span = Math.max(1, xmax - xmin);
  const avail = right - left;
  if (span > avail) {
    const scale = avail / span;
    for (const box of all) box.x = left + (box.x - xmin) * scale;
    xmin = Math.min(...all.map((box) => box.x - box.w / 2));
    xmax = Math.max(...all.map((box) => box.x + box.w / 2));
  }
  let shift = 0;
  if (xmin < left) shift = left - xmin;
  if (xmax + shift > right) shift -= xmax + shift - right;
  for (const box of all) box.cx = box.x + shift;
  for (const box of all) {
    const half = box.w / 2;
    box.cx = Math.min(right - half, Math.max(left + half, box.cx));
  }

  const labels = LABELS.slice();
  while (labels.length <= maxRow) labels.push("Later generation");

  const top = 48;
  const bot = 20;
  const rowHeights = [];
  for (let row = 0; row <= maxRow; row++) {
    const list = rows.get(row) || [];
    rowHeights[row] = Math.max(14, ...list.map((box) => box.h));
  }
  const gutters = maxRow;
  let gutterNeed = 10;
  const available = PH - bot - top;
  let used = rowHeights.reduce((sum, h) => sum + h, 0) + gutters * gutterNeed;
  if (used > available) {
    gutterNeed = Math.max(7, (available - rowHeights.reduce((sum, h) => sum + h, 0)) / Math.max(1, gutters));
    used = rowHeights.reduce((sum, h) => sum + h, 0) + gutters * gutterNeed;
  }
  const extra = Math.max(0, available - used) / Math.max(1, gutters);
  const rowTop = [];
  let y = top;
  for (let row = 0; row <= maxRow; row++) {
    rowTop[row] = y + rowHeights[row];
    y += rowHeights[row] + (row < maxRow ? gutterNeed + extra : 0);
  }
  for (const box of all) box.top = rowTop[box.row];

  const families = [];
  function walk(node) {
    if (node.kids.length) {
      families.push({
        row: node.row,
        parents: [node],
        children: node.kids,
        dashed: node.kids.map((kid) => kid.dashed),
      });
    }
    node.kids.forEach(walk);
  }
  walk(root);

  const byKey = Object.fromEntries(ancestors.map((box) => [box.key, box]));
  const pair = (parents, children, pdx) => {
    families.push({
      row: parents[0].row,
      parents,
      children,
      pdx: pdx || parents.map(() => 0),
      dashed: children.map(() => false),
    });
  };
  if (byKey.vt && byKey.nb && byKey.r5) pair([byKey.vt, byKey.nb], [byKey.r5]);
  if (byKey.s6 && byKey.s5) pair([byKey.s6], [byKey.s5]);
  if (byKey.c6 && byKey.v6 && byKey.c5) pair([byKey.c6, byKey.v6], [byKey.c5]);
  if (byKey.p5 && byKey.raf && byKey.gia && byKey.gb4) pair([byKey.p5], [byKey.raf, byKey.gia, byKey.gb4]);
  if (byKey.r5 && byKey.gv4) pair([byKey.r5], [byKey.gv4]);
  if (byKey.s5 && byKey.bs4) pair([byKey.s5], [byKey.bs4]);
  if (byKey.c5 && byKey.lc4) pair([byKey.c5], [byKey.lc4]);
  if (byKey.raf && byKey.sons) pair([byKey.raf], [byKey.sons]);
  if (byKey.gb4 && byKey.gv4 && byKey.sr3) pair([byKey.gb4, byKey.gv4], [byKey.sr3]);
  if (byKey.bs4 && byKey.lc4 && byKey.ac3) pair([byKey.bs4, byKey.lc4], [byKey.ac3]);
  if (byKey.sr3 && byKey.ac3) pair([byKey.sr3, byKey.ac3], [root], [0, -byKey.ac3.w / 4]);
  if (byKey.ac3 && byKey.sib) pair([byKey.ac3], [byKey.sib], [byKey.ac3.w / 4]);

  return { boxes: all, families, rowTop, rowHeights, maxRow, labels, root };
}

function drawPoster(doc, layout) {
  doc.rect(0, 0, PW, PH).fill("#ffffff");
  doc.font(fontName(true, true)).fontSize(24).fillColor(INK).text("Barrile Family Tree", 16, 16, { lineBreak: false });
  doc.font(fontName(false)).fontSize(13).fillColor(MUTED).text("Pietraperzia, Sicily, Italy", 248, 24, { lineBreak: false });

  for (let row = 0; row <= layout.maxRow; row++) {
    const label = layout.labels[row] || "";
    const mid = layout.rowTop[row] - layout.rowHeights[row] / 2;
    doc.save();
    doc.fillColor(LINE).font(fontName(false)).fontSize(7);
    doc.translate(12, mid);
    doc.rotate(-90);
    doc.text(label, -36, -3, { width: 72, align: "center", lineBreak: false });
    doc.restore();
  }

  for (const family of layout.families) {
    const parents = family.parents;
    const children = family.children;
    const gutterTop = layout.rowTop[family.row];
    const gutterBot = layout.rowTop[family.row + 1] - layout.rowHeights[family.row + 1];
    const barY = (gutterTop + gutterBot) / 2;
    const pdx = family.pdx || parents.map(() => 0);
    const px = parents.map((box, i) => box.cx + (pdx[i] || 0));
    const cx = children.map((box) => box.cx);
    const xs = [...px, ...cx];
    const lo = Math.min(...xs);
    const hi = Math.max(...xs);
    doc.save();
    doc.strokeColor(LINE).lineWidth(0.9);
    parents.forEach((box, i) => {
      doc.moveTo(px[i], box.top).lineTo(px[i], barY).stroke();
    });
    if (hi - lo > 0.5) doc.moveTo(lo, barY).lineTo(hi, barY).stroke();
    children.forEach((box, i) => {
      if (family.dashed && family.dashed[i]) doc.dash(3.2, { space: 2.2 });
      else doc.undash();
      doc.moveTo(cx[i], barY).lineTo(cx[i], box.top - box.h).stroke();
    });
    doc.restore();
  }

  for (const box of layout.boxes) {
    const x = box.cx - box.w / 2;
    const y = box.top - box.h;
    const fill = box.outline ? "#ffffff" : (FILL[box.color] || FILL.barrile);
    const stroke = box.outline ? (STROKE[box.color] || "#86b891") : "#374151";
    doc.save();
    doc.lineWidth(0.8).roundedRect(x, y, box.w, box.h, 2.2).fillAndStroke(fill, stroke);
    doc.restore();
    const lh = box.fs * 1.15;
    let ty = y + 1.8;
    for (const line of box.lines) {
      const size = box.fs + (line.bold ? 0.3 : 0);
      doc.font(fontName(line.bold)).fontSize(size).fillColor(INK);
      doc.text(line.text, x + 1.2, Math.min(ty, PH - 12), { width: Math.max(8, box.w - 2.4), align: "center", lineBreak: false });
      ty += lh;
    }
  }

  const prepared = new Date().toLocaleString("en-US", { month: "long", year: "numeric" });
  doc.font(fontName(false)).fontSize(8.5).fillColor(LINE);
  doc.text(
    `Prepared ${prepared}  ·  Living people shown by name only  ·  * = likely, not yet confirmed`,
    16,
    PH - 16,
    { width: PW - 32, align: "center", lineBreak: false }
  );
}

function buildPosterPdf(tree) {
  const layout = layoutPoster(tree);
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: [PW, PH],
      margin: 0,
      info: {
        Title: "Barrile Family Tree — 11×17 Poster",
        Author: "Barrile Family Tree",
        Subject: "Print-ready 17 × 11 inch landscape family tree poster",
      },
    });
    if (fs.existsSync(FONT_REG)) doc.registerFont("Barlow", FONT_REG);
    if (fs.existsSync(FONT_SEMI)) doc.registerFont("Barlow-Semibold", FONT_SEMI);
    if (fs.existsSync(FONT_BOLD)) doc.registerFont("Barlow-Bold", FONT_BOLD);
    const chunks = [];
    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
    drawPoster(doc, layout);
    doc.end();
  });
}

module.exports = {
  buildPosterPdf,
  layoutPoster,
  PW,
  PH,
};
