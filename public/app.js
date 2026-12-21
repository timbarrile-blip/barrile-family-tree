const CARD_W = 176;
const CARD_H = 118;
const COUPLE_GAP = 10;
const JOIN_W = 18;
const UNIT_GAP = 32;
const LEVEL_GAP = 132;
const PAD = 36;

const FAMILY_CHOICES = [
  { id: "home", label: "Vincenzo and Maria's family" },
  { id: "ancestors", label: "Include earlier family" },
  { id: "all", label: "The whole family" },
  { id: "philip", label: "Philip and Ruth's family", root: "philip-barrile" },
  { id: "kenyon", label: "May and Don Kenyon's family", root: "may-kenyon" },
  { id: "philipw", label: "Philip W. and Janet's family", root: "philip-w" },
  { id: "tim", label: "Richard and Diane's family", root: "richard-barrile" },
  { id: "salvatore", label: "Salvatore and Roberta's family", root: "salvatore-barrile" },
  { id: "nancy", label: "Nancy and Sam LaCava's family", root: "nancy-lacava" },
  { id: "anthony", label: "Anthony and Josephine's family", root: "anthony-barrile" },
  { id: "joseph", label: "Joseph and Mary's family", root: "joseph-barrile" },
  { id: "vinci", label: "Rose and Michele Vinci's family", root: "rose-vinci" },
  { id: "bill", label: "Bill, Donna, Jim, and Barbara's family", root: "biaggio-barrile" },
];

const state = {
  tree: null,
  notes: null,
  scope: "home",
  ancestorDepth: 2,
  collapsed: new Set(),
  defaultCollapsedReady: false,
  highlightId: "",
  scale: 1,
  x: 16,
  y: 16,
  dragging: false,
  lastX: 0,
  lastY: 0,
  pointers: new Map(),
  pinchStart: 0,
  pinchScale: 1,
  printBackup: null,
  admin: false,
  layout: null,
};

const $ = (id) => document.getElementById(id);

async function api(path, options) {
  const res = await fetch(path, {
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || "Something went wrong. Please try again.");
    err.status = res.status;
    throw err;
  }
  return data;
}

function peopleById() {
  return new Map(state.tree.people.map((p) => [p.id, p]));
}

function spousesOf(id) {
  return state.tree.unions
    .filter((u) => u.a === id || u.b === id)
    .map((u) => (u.a === id ? u.b : u.a));
}

function birthParentsOf(id) {
  return state.tree.links.filter((l) => l.child === id && l.kind !== "step").map((l) => l.parent);
}

function birthChildrenOf(id) {
  return state.tree.links.filter((l) => l.parent === id && l.kind !== "step").map((l) => l.child);
}

function parentsOf(id) {
  return state.tree.links.filter((l) => l.child === id).map((l) => l.parent);
}

function childrenOf(id) {
  return [...new Set(state.tree.links.filter((l) => l.parent === id).map((l) => l.child))];
}

function siblingsOf(id) {
  const parents = new Set(birthParentsOf(id));
  const sibs = new Set();
  for (const link of state.tree.links) {
    if (link.kind === "step") continue;
    if (parents.has(link.parent) && link.child !== id) sibs.add(link.child);
  }
  return [...sibs];
}

function yearOnly(value) {
  const match = String(value || "").match(/\d{4}/);
  return match ? match[0] : String(value || "");
}

function years(person) {
  if (!person || person.living) return "";
  if (person.birth && person.death) return `${yearOnly(person.birth)} – ${yearOnly(person.death)}`;
  if (person.birth) return `Born ${yearOnly(person.birth)}`;
  if (person.death) return `Died ${yearOnly(person.death)}`;
  return "";
}

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function personHaystack(person) {
  return [person.name, person.rel, ...(person.aliases || [])].join(" ").toLowerCase();
}

function searchPeople(query) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return state.tree.people
    .filter((person) => personHaystack(person).includes(q))
    .sort((a, b) => a.name.localeCompare(b.name))
    .slice(0, 12);
}

function sharedChildren(a, b) {
  const kidsA = new Set(birthChildrenOf(a));
  return birthChildrenOf(b).filter((id) => kidsA.has(id)).length;
}

function preferredSpouse(personId, visible) {
  const byId = peopleById();
  const options = spousesOf(personId)
    .filter((id) => visible.has(id) && byId.has(id))
    .map((id) => byId.get(id));
  if (!options.length) return null;
  options.sort((a, b) => {
    const childDiff = sharedChildren(personId, b.id) - sharedChildren(personId, a.id);
    if (childDiff) return childDiff;
    return (a.order || 0) - (b.order || 0);
  });
  return options[0];
}

function descendantsOf(rootIds) {
  const seen = new Set();
  const stack = [...rootIds];
  while (stack.length) {
    const id = stack.pop();
    if (seen.has(id)) continue;
    seen.add(id);
    for (const child of birthChildrenOf(id)) stack.push(child);
  }
  return seen;
}

function ancestorsOf(rootIds, depth = Infinity) {
  const seen = new Set();
  const stack = rootIds.map((id) => ({ id, depth: 0 }));
  while (stack.length) {
    const { id, depth: current } = stack.pop();
    if (current >= depth) continue;
    for (const parent of birthParentsOf(id)) {
      if (seen.has(parent)) continue;
      seen.add(parent);
      stack.push({ id: parent, depth: current + 1 });
    }
  }
  return seen;
}

function addSpouses(ids) {
  const next = new Set(ids);
  for (const id of ids) {
    for (const spouse of spousesOf(id)) next.add(spouse);
  }
  return next;
}

function visiblePeople() {
  const allIds = state.tree.people.map((p) => p.id);
  if (state.scope === "all") return new Set(allIds);
  if (state.scope === "ancestors") {
    const core = new Set(["vincenzo-barrile", "maria-salvaggio"]);
    descendantsOf(["vincenzo-barrile", "maria-salvaggio"]).forEach((id) => core.add(id));
    ancestorsOf(["vincenzo-barrile", "maria-salvaggio"], state.ancestorDepth).forEach((id) => core.add(id));
    return addSpouses(core);
  }
  const choice = FAMILY_CHOICES.find((item) => item.id === state.scope);
  if (choice && choice.root) {
    return addSpouses(descendantsOf([choice.root]));
  }
  return addSpouses(descendantsOf(["vincenzo-barrile", "maria-salvaggio"]));
}

function householdKey(memberIds) {
  return memberIds.slice().sort().join("|");
}

function buildHouseholds(visible) {
  const byId = peopleById();
  const claimed = new Set();
  const households = [];
  const householdByPerson = new Map();
  const people = [...visible].map((id) => byId.get(id)).filter(Boolean)
    .sort((a, b) => (a.generation - b.generation) || (a.order - b.order) || a.name.localeCompare(b.name));

  for (const person of people) {
    if (claimed.has(person.id)) continue;
    const spouse = preferredSpouse(person.id, visible);
    const mutual = spouse && preferredSpouse(spouse.id, visible)?.id === person.id;
    const members = [person];
    claimed.add(person.id);
    if (mutual && spouse && !claimed.has(spouse.id)) {
      members.push(spouse);
      claimed.add(spouse.id);
    }
    const extras = spousesOf(person.id)
      .map((id) => byId.get(id))
      .filter((other) => other && visible.has(other.id) && !claimed.has(other.id));
    for (const extra of extras) {
      members.push(extra);
      claimed.add(extra.id);
    }
    if (spouse && !mutual) {
      const otherExtras = spousesOf(spouse.id)
        .map((id) => byId.get(id))
        .filter((other) => other && visible.has(other.id) && !claimed.has(other.id) && other.id !== person.id);
      for (const extra of otherExtras) {
        members.push(extra);
        claimed.add(extra.id);
      }
    }
    members.sort((a, b) => (a.order || 0) - (b.order || 0));
    const blood = members.find((member) => birthParentsOf(member.id).some((id) => visible.has(id))) || members[0];
    const household = {
      id: householdKey(members.map((m) => m.id)),
      members,
      primary: blood,
      children: [],
      extraParentIds: [],
    };
    households.push(household);
    for (const member of members) householdByPerson.set(member.id, household);
  }

  for (const household of households) {
    const childIds = new Set();
    for (const member of household.members) {
      for (const childId of birthChildrenOf(member.id)) {
        if (visible.has(childId)) childIds.add(childId);
      }
    }
    const childHouseholds = [];
    const seen = new Set();
    for (const childId of childIds) {
      const childHousehold = householdByPerson.get(childId);
      if (!childHousehold || seen.has(childHousehold.id) || childHousehold === household) continue;
      const parentHouseholds = birthParentsOf(childHousehold.primary.id)
        .map((id) => householdByPerson.get(id))
        .filter(Boolean);
      const primaryParent = parentHouseholds.sort((a, b) => a.primary.order - b.primary.order)[0];
      if (primaryParent && primaryParent !== household) {
        household.extraParentIds.push(childHousehold.id);
        continue;
      }
      seen.add(childHousehold.id);
      childHouseholds.push(childHousehold);
    }
    childHouseholds.sort((a, b) => (a.primary.order - b.primary.order) || a.primary.name.localeCompare(b.primary.name));
    household.children = childHouseholds;
  }

  const childIds = new Set(households.flatMap((h) => h.children.map((c) => c.id)));
  const roots = households.filter((h) => !childIds.has(h.id));
  roots.sort((a, b) => (a.primary.generation - b.primary.generation) || (a.primary.order - b.primary.order));
  return { households, roots, householdByPerson };
}

function unitWidth(household) {
  const count = household.members.length;
  return count * CARD_W + Math.max(0, count - 1) * (COUPLE_GAP + JOIN_W);
}

function isCollapsed(household) {
  return state.collapsed.has(household.id) && household.children.length > 0;
}

function measure(household) {
  const self = unitWidth(household);
  if (isCollapsed(household) || !household.children.length) return self;
  const kids = household.children.reduce((sum, child, index) => sum + measure(child) + (index ? UNIT_GAP : 0), 0);
  return Math.max(self, kids);
}

function place(household, left, top, placed) {
  const width = measure(household);
  const self = unitWidth(household);
  const x = left + (width - self) / 2;
  placed.push({ household, x, y: top, w: self, h: CARD_H });
  if (isCollapsed(household) || !household.children.length) return;
  let childLeft = left;
  const childTop = top + CARD_H + LEVEL_GAP;
  for (const child of household.children) {
    const childWidth = measure(child);
    place(child, childLeft, childTop, placed);
    childLeft += childWidth + UNIT_GAP;
  }
}

function layoutTree() {
  const visible = visiblePeople();
  const built = buildHouseholds(visible);
  if (!state.defaultCollapsedReady) {
    applyDefaultCollapse(built.roots);
    state.defaultCollapsedReady = true;
  }
  const placed = [];
  let left = PAD;
  let maxBottom = PAD;
  for (const root of built.roots) {
    const width = measure(root);
    place(root, left, PAD, placed);
    left += width + UNIT_GAP * 1.4;
    maxBottom = Math.max(maxBottom, ...placed.map((item) => item.y + item.h));
  }
  const accounted = new Set();
  const markHousehold = (household) => {
    for (const member of household.members) accounted.add(member.id);
    for (const child of household.children) markHousehold(child);
  };
  for (const root of built.roots) markHousehold(root);
  const leftovers = [...visible].filter((id) => !accounted.has(id)).map((id) => peopleById().get(id)).filter(Boolean);
  const width = Math.max(720, left + PAD);
  const height = Math.max(360, maxBottom + PAD + 24);
  return { ...built, placed, leftovers, width, height, visible };
}

function applyDefaultCollapse(roots) {
  const walk = (household, depth) => {
    if (depth >= 2 && household.children.length) state.collapsed.add(household.id);
    for (const child of household.children) walk(child, depth + 1);
  };
  for (const root of roots) walk(root, 0);
}

function cardSubtitle(person) {
  if (person.living) return person.rel || "Family member";
  return years(person) || person.rel || "Family member";
}

function renderTree() {
  if (!state.tree) return;
  const canvas = $("tree-canvas");
  const layout = layoutTree();
  state.layout = layout;
  canvas.style.width = layout.width + "px";
  canvas.style.height = layout.height + "px";
  canvas.innerHTML = "";

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.classList.add("links");
  svg.setAttribute("width", layout.width);
  svg.setAttribute("height", layout.height);
  canvas.appendChild(svg);

  const placedByHousehold = new Map(layout.placed.map((item) => [item.household.id, item]));

  const drawLink = (from, to, dashed) => {
    const x1 = from.x + from.w / 2;
    const y1 = from.y + from.h;
    const x2 = to.x + to.w / 2;
    const y2 = to.y;
    const mid = (y1 + y2) / 2;
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", `M ${x1} ${y1} V ${mid} H ${x2} V ${y2}`);
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", dashed ? "#8a7560" : "#5c4a3a");
    path.setAttribute("stroke-width", "2.4");
    if (dashed) path.setAttribute("stroke-dasharray", "6 4");
    svg.appendChild(path);
  };

  for (const item of layout.placed) {
    if (isCollapsed(item.household)) continue;
    for (const child of item.household.children) {
      const childPlaced = placedByHousehold.get(child.id);
      if (childPlaced) drawLink(item, childPlaced, false);
    }
    for (const extraId of item.household.extraParentIds) {
      const childPlaced = placedByHousehold.get(extraId);
      if (childPlaced) drawLink(item, childPlaced, true);
    }
  }

  for (const item of layout.placed) {
    const couple = document.createElement("div");
    couple.className = "couple";
    couple.style.left = item.x + "px";
    couple.style.top = item.y + "px";
    item.household.members.forEach((person, index) => {
      if (index) {
        const join = document.createElement("div");
        join.className = "couple-join";
        join.textContent = "&";
        couple.appendChild(join);
      }
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `person-card ${person.living ? "living" : "deceased"}`;
      btn.dataset.person = person.id;
      if (state.highlightId === person.id) btn.classList.add("highlight");
      const star = person.likely ? " *" : "";
      btn.innerHTML = `<strong>${escapeHtml(person.name)}${star}</strong><span>${escapeHtml(cardSubtitle(person))}</span>`;
      btn.addEventListener("click", (event) => {
        event.stopPropagation();
        openPerson(person.id);
      });
      couple.appendChild(btn);
    });
    canvas.appendChild(couple);

    if (item.household.children.length) {
      const toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = "branch-toggle";
      const collapsed = isCollapsed(item.household);
      toggle.textContent = collapsed ? `Show family (${countPeople(item.household)})` : "Hide family";
      toggle.style.left = item.x + item.w / 2 - 78 + "px";
      toggle.style.top = item.y + CARD_H + 10 + "px";
      toggle.addEventListener("click", (event) => {
        event.stopPropagation();
        if (collapsed) state.collapsed.delete(item.household.id);
        else state.collapsed.add(item.household.id);
        renderTree();
      });
      canvas.appendChild(toggle);
    }
  }

  const other = $("other-people");
  if (layout.leftovers.length) {
    other.hidden = false;
    $("other-people-list").innerHTML = layout.leftovers.map((person) => `
      <button type="button" class="btn" data-person="${person.id}">${escapeHtml(person.name)}</button>
    `).join("");
    $("other-people-list").querySelectorAll("[data-person]").forEach((btn) => {
      btn.addEventListener("click", () => openPerson(btn.dataset.person));
    });
  } else {
    other.hidden = true;
    $("other-people-list").innerHTML = "";
  }

  $("view-label").textContent = viewLabel();
  applyTransform();
}

function countPeople(household) {
  let count = 0;
  const walk = (node) => {
    count += node.members.length;
    node.children.forEach(walk);
  };
  household.children.forEach(walk);
  return count;
}

function viewLabel() {
  const choice = FAMILY_CHOICES.find((item) => item.id === state.scope);
  if (state.scope === "ancestors") return "Showing earlier family and Vincenzo and Maria's family";
  return `Showing ${choice ? choice.label : "the family"}`;
}

function applyTransform() {
  $("tree-canvas").style.transform = `translate(${state.x}px, ${state.y}px) scale(${state.scale})`;
}

function fitTree() {
  const stage = $("tree-stage");
  const canvas = $("tree-canvas");
  const sw = stage.clientWidth;
  const sh = stage.clientHeight;
  const cw = canvas.offsetWidth || 1;
  const ch = canvas.offsetHeight || 1;
  state.scale = Math.min(1.15, Math.max(0.22, Math.min((sw - 20) / cw, (sh - 20) / ch)));
  state.x = Math.max(8, (sw - cw * state.scale) / 2);
  state.y = 10;
  applyTransform();
}

function focusPerson(id, scale = 1, centerCouple = false) {
  const layout = state.layout;
  if (!layout) return;
  const item = layout.placed.find((placed) => placed.household.members.some((person) => person.id === id));
  if (!item) {
    fitTree();
    return;
  }
  const stage = $("tree-stage");
  const memberIndex = Math.max(0, item.household.members.findIndex((person) => person.id === id));
  const cardLeft = item.x + memberIndex * (CARD_W + COUPLE_GAP + JOIN_W);
  const focusX = centerCouple ? item.x + item.w / 2 : cardLeft + CARD_W / 2;
  state.scale = scale;
  state.x = stage.clientWidth / 2 - focusX * state.scale;
  state.y = stage.clientHeight / 2 - (item.y + CARD_H / 2) * state.scale;
  applyTransform();
}

function readableStart() {
  const startId = state.tree.people.some((person) => person.id === "vincenzo-barrile")
    ? "vincenzo-barrile"
    : (state.layout && state.layout.placed[0] && state.layout.placed[0].household.primary.id);
  if (startId) {
    const phone = window.innerWidth < 760;
    focusPerson(startId, phone ? 0.76 : 1, true);
    state.y = 18;
    applyTransform();
    return;
  }
  fitTree();
}

function expandPathTo(id) {
  const layout = layoutTree();
  const household = layout.householdByPerson.get(id);
  if (!household) return;
  const parentOf = new Map();
  for (const item of layout.households) {
    for (const child of item.children) parentOf.set(child.id, item);
  }
  let current = household;
  while (current) {
    state.collapsed.delete(current.id);
    current = parentOf.get(current.id);
  }
}

function ensurePersonVisible(id) {
  const visible = visiblePeople();
  if (visible.has(id)) return;
  const home = addSpouses(descendantsOf(["vincenzo-barrile", "maria-salvaggio"]));
  if (home.has(id)) {
    state.scope = "home";
    return;
  }
  const ancestors = addSpouses(ancestorsOf(["vincenzo-barrile", "maria-salvaggio"]));
  if (ancestors.has(id) || birthParentsOf(id).some((parent) => ancestors.has(parent) || home.has(parent))) {
    state.scope = "ancestors";
    state.ancestorDepth = Infinity;
    return;
  }
  state.scope = "all";
}

function goToPerson(id) {
  ensurePersonVisible(id);
  state.defaultCollapsedReady = true;
  expandPathTo(id);
  state.highlightId = id;
  renderTree();
  focusPerson(id, window.innerWidth < 760 ? 0.95 : 1.05);
  $("search-results").hidden = true;
  $("family-search").value = peopleById().get(id)?.name || "";
}

function chip(id) {
  const person = peopleById().get(id);
  if (!person) return "";
  return `<button type="button" data-person="${person.id}">${escapeHtml(person.name)}</button>`;
}

function openModal(id) {
  $(id).hidden = false;
  $("modal-backdrop").hidden = false;
}

function closeModal(id) {
  $(id).hidden = true;
  if ([...document.querySelectorAll(".modal")].every((modal) => modal.hidden)) {
    $("modal-backdrop").hidden = true;
  }
}

function closeAllModals() {
  document.querySelectorAll(".modal").forEach((modal) => { modal.hidden = true; });
  $("modal-backdrop").hidden = true;
}

function openPerson(id) {
  const person = peopleById().get(id);
  if (!person) return;
  const parents = parentsOf(id);
  const spouses = spousesOf(id);
  const children = childrenOf(id);
  const siblings = siblingsOf(id);
  const details = [];
  if (!person.living) {
    if (person.birth) details.push(`<p><strong>Born:</strong> ${escapeHtml(person.birth)}${person.birthPlace ? " · " + escapeHtml(person.birthPlace) : ""}</p>`);
    if (person.death) details.push(`<p><strong>Died:</strong> ${escapeHtml(person.death)}${person.deathPlace ? " · " + escapeHtml(person.deathPlace) : ""}</p>`);
    if (person.notes) details.push(`<p>${escapeHtml(person.notes)}</p>`);
  } else {
    details.push(`<p>Living — name and relationship only.</p>`);
  }
  $("person-body").innerHTML = `
    <p class="eyebrow">${person.living ? "Living" : "Deceased"}${person.likely ? " · likely" : ""}</p>
    <h2 id="person-name">${escapeHtml(person.name)}</h2>
    <p>${escapeHtml(person.rel || "Family member")}</p>
    ${details.join("")}
    <h3>Parents</h3>
    <div class="kin">${parents.map(chip).join("") || "<span>None listed</span>"}</div>
    <h3>Spouse</h3>
    <div class="kin">${spouses.map(chip).join("") || "<span>None listed</span>"}</div>
    <h3>Children</h3>
    <div class="kin">${children.map(chip).join("") || "<span>None listed</span>"}</div>
    <h3>Brothers and sisters</h3>
    <div class="kin">${siblings.map(chip).join("") || "<span>None listed</span>"}</div>
    ${personRecordsHtml(person.id)}
    <div class="person-actions">
      <button type="button" class="btn btn-add" data-add="child">+ Add Child</button>
      <button type="button" class="btn btn-add" data-add="spouse">+ Add Spouse</button>
      <button type="button" class="btn btn-add" data-add="parent">+ Add Parent</button>
      <button type="button" class="btn" data-correct="${person.id}">Suggest a Correction</button>
    </div>
  `;
  openModal("person-modal");
  $("person-body").querySelectorAll("[data-person]").forEach((btn) => {
    btn.addEventListener("click", () => {
      goToPerson(btn.dataset.person);
      openPerson(btn.dataset.person);
    });
  });
  $("person-body").querySelectorAll("[data-add]").forEach((btn) => {
    btn.addEventListener("click", () => openAddForm({ connectedId: person.id, relationship: btn.dataset.add }));
  });
  $("person-body").querySelector("[data-correct]").addEventListener("click", () => openCorrectForm(person.id));
  $("person-body").querySelectorAll("[data-record]").forEach((btn) => {
    btn.addEventListener("click", () => openRecord(btn.dataset.record));
  });
}

function fillSearchResults(container, query, onPick) {
  const matches = searchPeople(query);
  if (!query.trim() || !matches.length) {
    container.hidden = true;
    container.innerHTML = matches.length ? "" : (query.trim() ? "<p style='padding:12px'>No matching names.</p>" : "");
    if (query.trim() && !matches.length) container.hidden = false;
    return;
  }
  container.hidden = false;
  container.innerHTML = matches.map((person) => `
    <button type="button" data-person="${person.id}">
      <strong>${escapeHtml(person.name)}</strong>
      <small>${escapeHtml(person.rel || "Family member")}</small>
    </button>
  `).join("");
  container.querySelectorAll("[data-person]").forEach((btn) => {
    btn.addEventListener("click", () => onPick(btn.dataset.person));
  });
}

function relationshipPhrase(relationship, name) {
  if (relationship === "child") return `Adding a child of ${name}`;
  if (relationship === "spouse") return `Adding a spouse of ${name}`;
  if (relationship === "parent") return `Adding a parent of ${name}`;
  return `Connected to ${name}`;
}

function openAddForm({ connectedId = "", relationship = "child" } = {}) {
  closeModal("person-modal");
  $("add-form").reset();
  $("add-status").textContent = "";
  $("add-status").className = "status";
  $("connected-id").value = connectedId;
  $("relative-search").value = "";
  $("relative-results").hidden = true;
  const person = peopleById().get(connectedId);
  if (person) {
    $("connected-summary").hidden = false;
    $("relative-picker").hidden = true;
    $("connected-text").textContent = relationshipPhrase(relationship, person.name);
  } else {
    $("connected-summary").hidden = true;
    $("relative-picker").hidden = false;
    $("connected-text").textContent = "";
  }
  const radio = document.querySelector(`#add-form input[name="relationship"][value="${relationship}"]`);
  if (radio) radio.checked = true;
  syncLivingFields();
  openModal("add-modal");
}

function openCorrectForm(id) {
  const person = peopleById().get(id);
  if (!person) return;
  closeModal("person-modal");
  $("correct-form").reset();
  $("correct-status").textContent = "";
  $("correct-person-id").value = person.id;
  $("correct-intro").textContent = `Tell Tim what should be corrected for ${person.name}.`;
  $("correct-name").value = person.name;
  $("correct-rel").value = person.rel || "";
  const livingValue = person.living ? "living" : "deceased";
  const radio = document.querySelector(`#correct-form input[name="correctLiving"][value="${livingValue}"]`);
  if (radio) radio.checked = true;
  $("correct-birth").value = person.living ? "" : (person.birth || "");
  $("correct-death").value = person.living ? "" : (person.death || "");
  syncCorrectFields();
  openModal("correct-modal");
}

function livingSelected(form, name = "living") {
  return form.querySelector(`input[name="${name}"]:checked`)?.value === "living";
}

function syncLivingFields() {
  $("deceased-fields").hidden = livingSelected($("add-form"));
}

function syncCorrectFields() {
  $("correct-deceased-fields").hidden = livingSelected($("correct-form"), "correctLiving");
}

function senderName(value) {
  return String(value || "").trim() || "A family member";
}

function familyRecords() {
  return (state.notes && state.notes.records) || [];
}

function recordsForPerson(personId) {
  return familyRecords().filter((record) => (record.people || []).includes(personId));
}

function recordCard(record) {
  return `
    <button type="button" class="record-card" data-record="${escapeHtml(record.id)}">
      <img src="${escapeHtml(record.src)}" alt="${escapeHtml(record.alt)}" />
      <strong>${escapeHtml(record.title)}</strong>
      <span>${escapeHtml(record.caption)}</span>
    </button>
  `;
}

function personRecordsHtml(personId) {
  const records = recordsForPerson(personId);
  if (!records.length) return "";
  return `
    <h3>Old Sicily records</h3>
    <div class="person-records">
      ${records.map((record) => `
        <button type="button" class="btn" data-record="${escapeHtml(record.id)}">${escapeHtml(record.title)}</button>
      `).join("")}
    </div>
  `;
}

function renderRecordsGallery() {
  $("records-gallery").innerHTML = familyRecords().map(recordCard).join("") || "<p>No church records are listed yet.</p>";
  $("records-gallery").querySelectorAll("[data-record]").forEach((btn) => {
    btn.addEventListener("click", () => openRecord(btn.dataset.record));
  });
}

function openRecord(recordId) {
  const record = familyRecords().find((item) => item.id === recordId);
  if (!record) return;
  $("lightbox-title").textContent = record.title;
  $("lightbox-image").src = record.src;
  $("lightbox-image").alt = record.alt;
  $("lightbox-caption").textContent = record.caption;
  openModal("lightbox-modal");
}

function renderNotes() {
  const notes = state.notes;
  $("notes-body").innerHTML = `
    <article><p>${escapeHtml(notes.intro)}</p></article>
    ${notes.sections.map((section) => `
      <article>
        <h3>${escapeHtml(section.title)}</h3>
        ${section.body.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
      </article>
    `).join("")}
    <article>
      <h3>Old Sicily Records (16)</h3>
      <p>Tap a record to see the old handwritten church page larger.</p>
      <div class="records-gallery">
        ${familyRecords().map(recordCard).join("")}
      </div>
    </article>
    <article>
      <h3>Sources</h3>
      <ul>
        ${notes.sources.map((s) => `<li><a href="${escapeHtml(s.href)}" target="_blank" rel="noopener">${escapeHtml(s.title)}</a></li>`).join("")}
      </ul>
    </article>
  `;
  $("notes-body").querySelectorAll("[data-record]").forEach((btn) => {
    btn.addEventListener("click", () => openRecord(btn.dataset.record));
  });
}

function renderFamilyChoices() {
  $("family-choices").innerHTML = FAMILY_CHOICES.map((choice) => `
    <button type="button" class="btn" data-scope="${choice.id}">${escapeHtml(choice.label)}</button>
  `).join("") + `<button type="button" class="btn" data-expand-all="1">Open every family branch</button>`;
  $("family-choices").querySelectorAll("[data-scope]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.scope = btn.dataset.scope;
      if (state.scope === "ancestors") state.ancestorDepth = Infinity;
      state.collapsed = new Set();
      state.defaultCollapsedReady = false;
      state.highlightId = "";
      closeModal("family-modal");
      renderTree();
      readableStart();
    });
  });
  $("family-choices").querySelector("[data-expand-all]").addEventListener("click", () => {
    state.collapsed = new Set();
    state.defaultCollapsedReady = true;
    closeModal("family-modal");
    renderTree();
    fitTree();
  });
}

async function refreshAdmin() {
  const session = await api("/api/admin/session");
  state.admin = session.authenticated;
  $("admin-login").hidden = session.authenticated;
  $("admin-app").hidden = !session.authenticated;
  if (!session.configured) {
    $("admin-login-status").textContent = "Admin is locked until the passcode is set.";
    $("admin-login-status").className = "status err";
  }
  if (!session.authenticated) return;
  const pending = await api("/api/admin/submissions?status=pending");
  $("pending-list").innerHTML = pending.submissions.map(renderSubmission).join("") || "<p>Nothing is waiting for approval.</p>";
  $("pending-list").querySelectorAll("[data-approve]").forEach((btn) => btn.addEventListener("click", () => review(btn.dataset.approve, "approve")));
  $("pending-list").querySelectorAll("[data-edit]").forEach((btn) => btn.addEventListener("click", () => startEdit(btn.dataset.edit)));
  $("pending-list").querySelectorAll("[data-reject]").forEach((btn) => btn.addEventListener("click", () => review(btn.dataset.reject, "reject")));
  $("pending-list").querySelectorAll("[data-save-edit]").forEach((btn) => btn.addEventListener("click", () => review(btn.dataset.saveEdit, "edit")));
  const history = await api("/api/admin/history");
  $("history-list").innerHTML = history.history.map((item) => `
    <div class="review-card"><strong>${escapeHtml(plainHistory(item.action))}</strong><p>${escapeHtml(item.summary)}</p></div>
  `).join("") || "<p>No changes yet.</p>";
}

function plainHistory(action) {
  if (action === "approved") return "Approved";
  if (action === "rejected") return "Not added";
  if (action === "admin-add") return "Added";
  if (action === "admin-edit") return "Changed";
  if (action === "admin-remove") return "Removed";
  return "Updated";
}

function renderSubmission(sub) {
  const p = sub.payload;
  const target = p.connectedId || p.personId;
  const targetPerson = peopleById().get(target);
  const kind = sub.type === "add" ? "Add" : "Correction";
  return `
    <article class="review-card" data-sub="${sub.id}">
      <strong>${kind}: ${escapeHtml(p.fullName)}</strong>
      <p>From ${escapeHtml(sub.submittedBy)}</p>
      <p>${escapeHtml(p.relationship || p.relationshipLabel || "")} ${targetPerson ? "· " + escapeHtml(targetPerson.name) : ""}</p>
      <p>${p.living ? "Living — name and relationship only" : escapeHtml([p.birthYear, p.deathYear].filter(Boolean).join(" · "))}</p>
      <p>${escapeHtml(sub.note || "")}</p>
      <div class="edit-box" hidden>
        <label>Corrected name <input data-edit-name="${sub.id}" value="${escapeHtml(p.fullName)}" /></label>
      </div>
      <div class="row-actions">
        <button type="button" class="btn btn-add" data-approve="${sub.id}">Approve</button>
        <button type="button" class="btn" data-edit="${sub.id}">Make a change</button>
        <button type="button" class="btn btn-add" data-save-edit="${sub.id}" hidden>Save and approve</button>
        <button type="button" class="btn" data-reject="${sub.id}">Do not add</button>
      </div>
    </article>
  `;
}

function startEdit(id) {
  const card = document.querySelector(`[data-sub="${id}"]`);
  if (!card) return;
  card.querySelector(".edit-box").hidden = false;
  card.querySelector("[data-save-edit]").hidden = false;
}

async function review(id, action) {
  if (action === "reject") {
    await api(`/api/admin/submissions/${id}/reject`, { method: "POST", body: JSON.stringify({ reviewNote: "" }) });
  } else if (action === "edit") {
    const input = document.querySelector(`[data-edit-name="${id}"]`);
    const fullName = input ? input.value.trim() : "";
    if (!fullName) return;
    await api(`/api/admin/submissions/${id}/approve`, { method: "POST", body: JSON.stringify({ payload: { fullName } }) });
  } else {
    await api(`/api/admin/submissions/${id}/approve`, { method: "POST", body: JSON.stringify({}) });
  }
  await reloadTree();
  await refreshAdmin();
}

function fillAdminPerson(id) {
  const person = peopleById().get(id);
  if (!person) return;
  $("admin-person-select").value = person.id;
  $("admin-person-search").value = person.name;
  $("admin-name").value = person.name;
  $("admin-rel").value = person.rel || "";
  $("admin-living").checked = person.living;
  $("admin-detail-fields").hidden = person.living;
  $("admin-birth").value = person.living ? "" : (person.birth || "");
  $("admin-death").value = person.living ? "" : (person.death || "");
  $("admin-notes").value = person.living ? "" : (person.notes || "");
}

async function reloadTree() {
  state.tree = await api("/api/tree");
  renderTree();
}

function bindTreeGestures() {
  const stage = $("tree-stage");
  stage.addEventListener("pointerdown", (event) => {
    if (event.target.closest(".person-card, .branch-toggle")) return;
    state.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (state.pointers.size === 1) {
      state.dragging = true;
      state.lastX = event.clientX;
      state.lastY = event.clientY;
    }
    if (state.pointers.size === 2) {
      const pts = [...state.pointers.values()];
      state.pinchStart = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      state.pinchScale = state.scale;
      state.dragging = false;
    }
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener("pointermove", (event) => {
    if (state.pointers.has(event.pointerId)) {
      state.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    }
    if (state.pointers.size === 2) {
      const pts = [...state.pointers.values()];
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (state.pinchStart) {
        state.scale = Math.min(1.8, Math.max(0.22, state.pinchScale * (dist / state.pinchStart)));
        applyTransform();
      }
      return;
    }
    if (!state.dragging) return;
    state.x += event.clientX - state.lastX;
    state.y += event.clientY - state.lastY;
    state.lastX = event.clientX;
    state.lastY = event.clientY;
    applyTransform();
  });
  const endPointer = (event) => {
    state.pointers.delete(event.pointerId);
    if (state.pointers.size < 2) state.pinchStart = 0;
    if (state.pointers.size === 0) state.dragging = false;
  };
  stage.addEventListener("pointerup", endPointer);
  stage.addEventListener("pointercancel", endPointer);
  stage.addEventListener("wheel", (event) => {
    event.preventDefault();
    state.scale = Math.min(1.8, Math.max(0.22, state.scale * (event.deltaY < 0 ? 1.08 : 0.92)));
    applyTransform();
  }, { passive: false });
}

function printCard(person) {
  const star = person.likely ? " *" : "";
  return `<div class="person-card ${person.living ? "living" : "deceased"}"><strong>${escapeHtml(person.name)}${star}</strong><span>${escapeHtml(cardSubtitle(person))}</span></div>`;
}

function printFamily(household) {
  const couple = household.members.map(printCard).join('<div class="couple-join">&</div>');
  const children = household.children.map(printFamily).join("");
  return `<section class="print-family"><div class="print-couple">${couple}</div>${children ? `<div class="print-children">${children}</div>` : ""}</section>`;
}

function preparePrintView() {
  if (!state.printBackup) {
    state.printBackup = {
      collapsed: new Set(state.collapsed),
      scale: state.scale,
      x: state.x,
      y: state.y,
      highlightId: state.highlightId,
    };
  }
  state.collapsed = new Set();
  state.defaultCollapsedReady = true;
  renderTree();
  const roots = state.layout ? state.layout.roots : [];
  $("print-tree").hidden = false;
  $("print-tree").innerHTML = roots.map(printFamily).join("") || "<p>No family members to print.</p>";
}

function restoreAfterPrint() {
  if (!state.printBackup) return;
  state.collapsed = new Set(state.printBackup.collapsed);
  state.scale = state.printBackup.scale;
  state.x = state.printBackup.x;
  state.y = state.printBackup.y;
  state.highlightId = state.printBackup.highlightId;
  state.printBackup = null;
  $("print-tree").hidden = true;
  $("print-tree").innerHTML = "";
  renderTree();
}

function printTree() {
  preparePrintView();
  window.print();
}

async function boot() {
  state.tree = await api("/api/tree");
  state.notes = await api("/api/notes");
  renderFamilyChoices();
  renderNotes();
  renderRecordsGallery();
  renderTree();
  readableStart();
  bindTreeGestures();

  $("family-search").addEventListener("input", () => {
    fillSearchResults($("search-results"), $("family-search").value, (id) => goToPerson(id));
  });
  $("add-someone").addEventListener("click", () => openAddForm());
  $("print-btn").addEventListener("click", printTree);
  $("show-family").addEventListener("click", () => openModal("family-modal"));
  $("zoom-in").addEventListener("click", () => { state.scale = Math.min(1.8, state.scale * 1.15); applyTransform(); });
  $("zoom-out").addEventListener("click", () => { state.scale = Math.max(0.22, state.scale / 1.15); applyTransform(); });
  $("zoom-fit").addEventListener("click", fitTree);
  $("notes-btn").addEventListener("click", () => openModal("notes-modal"));
  $("records-btn").addEventListener("click", () => {
    renderRecordsGallery();
    openModal("records-modal");
  });
  $("admin-btn").addEventListener("click", async () => {
    openModal("admin-modal");
    await refreshAdmin();
  });
  $("change-relative").addEventListener("click", () => {
    $("connected-summary").hidden = true;
    $("relative-picker").hidden = false;
    $("connected-id").value = "";
  });
  $("relative-search").addEventListener("input", () => {
    fillSearchResults($("relative-results"), $("relative-search").value, (id) => {
      const person = peopleById().get(id);
      $("connected-id").value = id;
      $("relative-search").value = person.name;
      $("relative-results").hidden = true;
      $("connected-summary").hidden = false;
      $("relative-picker").hidden = true;
      const relationship = $("add-form").querySelector('input[name="relationship"]:checked')?.value || "child";
      $("connected-text").textContent = relationshipPhrase(relationship, person.name);
    });
  });
  $("add-form").addEventListener("change", syncLivingFields);
  $("correct-form").addEventListener("change", syncCorrectFields);
  $("add-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.target;
    const living = livingSelected(form);
    const connectedId = $("connected-id").value;
    const relationship = form.querySelector('input[name="relationship"]:checked')?.value;
    if (!connectedId) {
      $("add-status").textContent = "Please choose the family member they are related to.";
      $("add-status").className = "status err";
      return;
    }
    if (!relationship) {
      $("add-status").textContent = "Please choose child, spouse, or parent.";
      $("add-status").className = "status err";
      return;
    }
    try {
      await api("/api/submissions", {
        method: "POST",
        body: JSON.stringify({
          type: "add",
          connectedId,
          relationship,
          fullName: form.fullName.value,
          living,
          birthYear: living ? "" : form.birthYear.value,
          deathYear: living ? "" : form.deathYear.value,
          sourceNote: "",
          submittedBy: senderName(form.submittedBy.value),
          note: "",
        }),
      });
      $("add-status").textContent = "Thank you! Tim will review this and add it to the tree.";
      $("add-status").className = "status ok";
      form.reset();
      $("connected-id").value = connectedId;
      syncLivingFields();
    } catch (err) {
      $("add-status").textContent = err.message;
      $("add-status").className = "status err";
    }
  });
  $("correct-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const living = livingSelected($("correct-form"), "correctLiving");
    try {
      await api("/api/submissions", {
        method: "POST",
        body: JSON.stringify({
          type: "edit",
          personId: $("correct-person-id").value,
          fullName: $("correct-name").value,
          relationshipLabel: $("correct-rel").value,
          living,
          birthYear: living ? "" : $("correct-birth").value,
          deathYear: living ? "" : $("correct-death").value,
          sourceNote: "",
          submittedBy: senderName($("correct-your-name").value),
          note: $("correct-note").value,
        }),
      });
      $("correct-status").textContent = "Thank you! Tim will review this and add it to the tree.";
      $("correct-status").className = "status ok";
    } catch (err) {
      $("correct-status").textContent = err.message;
      $("correct-status").className = "status err";
    }
  });

  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () => closeModal(btn.dataset.close));
  });
  $("modal-backdrop").addEventListener("click", closeAllModals);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeAllModals();
  });

  $("admin-login-btn").addEventListener("click", async () => {
    try {
      await api("/api/admin/login", { method: "POST", body: JSON.stringify({ passcode: $("admin-passcode").value }) });
      $("admin-passcode").value = "";
      $("admin-login-status").textContent = "";
      await refreshAdmin();
    } catch (err) {
      $("admin-login-status").textContent = err.message;
      $("admin-login-status").className = "status err";
    }
  });
  $("admin-passcode").addEventListener("keydown", (event) => {
    if (event.key === "Enter") $("admin-login-btn").click();
  });
  $("admin-logout").addEventListener("click", async () => {
    await api("/api/admin/logout", { method: "POST", body: "{}" });
    await refreshAdmin();
  });
  $("export-btn").addEventListener("click", async () => {
    const data = await api("/api/admin/export");
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "barrile-family-tree.json";
    a.click();
    URL.revokeObjectURL(url);
  });
  $("admin-person-search").addEventListener("input", () => {
    fillSearchResults($("admin-person-results"), $("admin-person-search").value, (id) => {
      $("admin-person-results").hidden = true;
      fillAdminPerson(id);
    });
  });
  $("admin-living").addEventListener("change", () => {
    $("admin-detail-fields").hidden = $("admin-living").checked;
  });
  $("admin-person-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const id = $("admin-person-select").value;
    if (!id) return;
    const living = $("admin-living").checked;
    await api("/api/admin/people/" + id, {
      method: "PUT",
      body: JSON.stringify({
        name: $("admin-name").value,
        rel: $("admin-rel").value,
        living,
        birth: living ? "" : $("admin-birth").value,
        death: living ? "" : $("admin-death").value,
        notes: living ? "" : $("admin-notes").value,
      }),
    });
    await reloadTree();
    fillAdminPerson(id);
  });
  $("admin-delete").addEventListener("click", async () => {
    const id = $("admin-person-select").value;
    if (!id || !confirm("Remove this person from the tree?")) return;
    await api("/api/admin/people/" + id, { method: "DELETE" });
    $("admin-person-select").value = "";
    await reloadTree();
  });
  $("new-connected-search").addEventListener("input", () => {
    fillSearchResults($("new-connected-results"), $("new-connected-search").value, (id) => {
      const person = peopleById().get(id);
      $("new-connected").value = id;
      $("new-connected-search").value = person.name;
      $("new-connected-results").hidden = true;
    });
  });
  $("admin-add-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    await api("/api/admin/people", {
      method: "POST",
      body: JSON.stringify({
        name: $("new-name").value,
        living: $("new-living").checked,
        connectedId: $("new-connected").value,
        relationship: $("new-relationship").value,
      }),
    });
    $("new-name").value = "";
    await reloadTree();
    await refreshAdmin();
  });

  window.addEventListener("beforeprint", preparePrintView);
  window.addEventListener("afterprint", restoreAfterPrint);
  window.addEventListener("resize", () => {
    if (!state.printBackup) applyTransform();
  });
}

boot().catch((err) => {
  document.body.insertAdjacentHTML("afterbegin", `<p class="status err">Could not load the family tree. ${escapeHtml(err.message)}</p>`);
});
