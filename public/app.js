const GEN_LABELS = {
  "-8": "6x-great-grandparents",
  "-7": "5x-great-grandparents",
  "-6": "4x-great-grandparents",
  "-5": "3x-great-grandparents",
  "-4": "2x-great-grandparents",
  "-3": "Great-grandparents",
  "-2": "Grandparents",
  "-1": "Parents",
  "0": "Tim's generation",
  "1": "Next generation",
};

const BRANCH_LABELS = {
  all: "All branches",
  ancestors: "Earlier Barrile, Vitale & Bonaffini",
  salvaggio: "Salvaggio & Costa",
  brooks: "Brooks & Farrand",
  barrile: "Tim's Barrile line",
  philipw: "Philip W.",
  kenyon: "Kenyon",
  salvatore: "Salvatore",
  lacava: "LaCava",
  anthony: "Anthony & Tony",
  joseph: "Joseph F.",
  vinci: "Vinci",
  bill: "Bill, Donna, Jim & Barbara",
};

const state = {
  tree: null,
  notes: null,
  view: "tree",
  scale: 0.72,
  x: 24,
  y: 16,
  dragging: false,
  lastX: 0,
  lastY: 0,
  admin: false,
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
    const err = new Error(data.error || "Request failed");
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

function parentsOf(id) {
  return state.tree.links.filter((l) => l.child === id).map((l) => l.parent);
}

function childrenOf(id) {
  return state.tree.links.filter((l) => l.parent === id).map((l) => l.child);
}

function siblingsOf(id) {
  const parents = new Set(parentsOf(id));
  const sibs = new Set();
  for (const link of state.tree.links) {
    if (parents.has(link.parent) && link.child !== id) sibs.add(link.child);
  }
  return [...sibs];
}

function years(person) {
  if (person.living) return "";
  if (person.birth && person.death) return `${person.birth} – ${person.death}`;
  if (person.birth) return `b. ${person.birth}`;
  if (person.death) return `d. ${person.death}`;
  return "";
}

function buildCards() {
  const byId = peopleById();
  const used = new Set();
  const cards = [];
  const unions = [...state.tree.unions].sort((a, b) => a.id.localeCompare(b.id));
  for (const union of unions) {
    const a = byId.get(union.a);
    const b = byId.get(union.b);
    if (!a || !b || used.has(a.id) || used.has(b.id)) continue;
    if (a.generation !== b.generation) continue;
    const primary = a.order <= b.order ? a : b;
    const spouse = primary.id === a.id ? b : a;
    used.add(a.id);
    used.add(b.id);
    cards.push({
      id: primary.id,
      memberIds: [primary.id, spouse.id],
      person: primary,
      spouse,
      generation: primary.generation,
      order: Math.min(primary.order, spouse.order),
      branch: primary.branch,
    });
  }
  for (const person of state.tree.people) {
    if (used.has(person.id)) continue;
    cards.push({
      id: person.id,
      memberIds: [person.id],
      person,
      spouse: null,
      generation: person.generation,
      order: person.order,
      branch: person.branch,
    });
  }
  return cards;
}

function layoutCards(cards) {
  const gens = [...new Set(cards.map((c) => c.generation))].sort((a, b) => a - b);
  const cardW = 168;
  const cardH = 78;
  const gapX = 14;
  const gapY = 54;
  const left = 36;
  let y = 18;
  const placed = [];
  for (const gen of gens) {
    const row = cards.filter((c) => c.generation === gen).sort((a, b) => a.order - b.order || a.person.name.localeCompare(b.person.name));
    let x = left;
    for (const card of row) {
      placed.push({ ...card, x, y, w: cardW, h: cardH });
      x += cardW + gapX;
    }
    y += cardH + gapY;
  }
  const width = Math.max(800, ...placed.map((c) => c.x + c.w + 24));
  const height = y + 12;
  return { placed, width, height, gens };
}

function renderTree() {
  const canvas = $("tree-canvas");
  const branch = $("branch-filter").value;
  const gen = $("generation-filter").value;
  const q = $("tree-search").value.trim().toLowerCase();
  let cards = buildCards();
  if (branch !== "all") cards = cards.filter((c) => c.branch === branch || (c.spouse && c.spouse.branch === branch));
  if (gen !== "all") cards = cards.filter((c) => String(c.generation) === gen);
  const layout = layoutCards(cards);
  canvas.style.width = layout.width + "px";
  canvas.style.height = layout.height + "px";
  canvas.innerHTML = "";

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.classList.add("links");
  svg.setAttribute("width", layout.width);
  svg.setAttribute("height", layout.height);
  canvas.appendChild(svg);

  const cardByPerson = new Map();
  for (const card of layout.placed) {
    for (const id of card.memberIds) cardByPerson.set(id, card);
  }

  for (const link of state.tree.links) {
    const parentCard = cardByPerson.get(link.parent);
    const childCard = cardByPerson.get(link.child);
    if (!parentCard || !childCard || parentCard === childCard) continue;
    const x1 = parentCard.x + parentCard.w / 2;
    const y1 = parentCard.y + parentCard.h;
    const x2 = childCard.x + childCard.w / 2;
    const y2 = childCard.y;
    const mid = (y1 + y2) / 2;
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", `M ${x1} ${y1} V ${mid} H ${x2} V ${y2}`);
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", link.likely || link.kind === "step" ? "#b7a48c" : "#8d7b68");
    path.setAttribute("stroke-width", "1.2");
    if (link.likely || link.kind === "step") path.setAttribute("stroke-dasharray", "4 3");
    svg.appendChild(path);
  }

  for (const genValue of layout.gens) {
    const row = layout.placed.find((c) => c.generation === genValue);
    if (!row) continue;
    const label = document.createElement("div");
    label.className = "gen-label";
    label.style.top = row.y + "px";
    label.style.height = row.h + "px";
    label.textContent = GEN_LABELS[String(genValue)] || `Generation ${genValue}`;
    canvas.appendChild(label);
  }

  for (const card of layout.placed) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.dataset.person = card.person.id;
    btn.dataset.members = card.memberIds.join(" ");
    btn.className = `card ${card.branch}${card.person.living ? " living" : ""}`;
    btn.style.left = card.x + "px";
    btn.style.top = card.y + "px";
    const star = card.person.likely || (card.spouse && card.spouse.likely) ? " *" : "";
    const spouseText = card.spouse ? ` & ${card.spouse.name}` : "";
    const dateText = years(card.person);
    btn.innerHTML = `<strong>${escapeHtml(card.person.name)}${escapeHtml(spouseText)}${star}</strong><span>${escapeHtml(dateText || card.person.rel || "")}</span>`;
    const hay = card.memberIds.map((id) => {
      const p = peopleById().get(id);
      return [p.name, ...(p.aliases || [])].join(" ");
    }).join(" ").toLowerCase();
    if (q) {
      if (hay.includes(q)) btn.classList.add("match");
      else btn.classList.add("dim");
    }
    btn.addEventListener("click", (event) => {
      event.stopPropagation();
      openPerson(card.person.id);
    });
    canvas.appendChild(btn);
  }
  applyTransform();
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
  state.scale = Math.min(1, Math.max(0.18, Math.min((sw - 16) / cw, (sh - 16) / ch)));
  state.x = 8;
  state.y = 8;
  applyTransform();
}

function focusPerson(id, scale = 0.92) {
  const canvas = $("tree-canvas");
  const stage = $("tree-stage");
  const cards = [...canvas.querySelectorAll(".card")];
  const match = cards.find((card) => (card.dataset.members || "").split(" ").includes(id));
  const target = match || cards.find((card) => card.classList.contains("match"));
  if (!target) {
    fitTree();
    return;
  }
  state.scale = scale;
  const left = parseFloat(target.style.left) || 0;
  const top = parseFloat(target.style.top) || 0;
  state.x = stage.clientWidth / 2 - (left + 84) * state.scale;
  state.y = stage.clientHeight / 2 - (top + 39) * state.scale;
  applyTransform();
}

function readableTree() {
  const gen = $("generation-filter").value;
  const branch = $("branch-filter").value;
  const q = $("tree-search").value.trim();
  if (q) {
    const person = state.tree.people.find((p) => [p.name, ...(p.aliases || [])].join(" ").toLowerCase().includes(q.toLowerCase()));
    if (person) {
      focusPerson(person.id, 1);
      return;
    }
  }
  if (gen !== "all" || branch !== "all") {
    fitTree();
    if (state.scale < 0.7) {
      state.scale = 0.85;
      state.x = 12;
      state.y = 12;
      applyTransform();
    }
    return;
  }
  focusPerson("vincenzo-barrile", window.innerWidth < 720 ? 0.78 : 0.95);
}

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function chip(id) {
  const person = peopleById().get(id);
  if (!person) return "";
  return `<button type="button" data-person="${person.id}">${escapeHtml(person.name)}</button>`;
}

function openPerson(id) {
  const person = peopleById().get(id);
  if (!person) return;
  const parents = parentsOf(id);
  const spouses = spousesOf(id);
  const children = [...new Set(childrenOf(id))];
  const siblings = siblingsOf(id);
  const details = [];
  if (!person.living) {
    if (person.birth) details.push(`<p><strong>Born:</strong> ${escapeHtml(person.birth)}${person.birthPlace ? " · " + escapeHtml(person.birthPlace) : ""}</p>`);
    if (person.death) details.push(`<p><strong>Died:</strong> ${escapeHtml(person.death)}${person.deathPlace ? " · " + escapeHtml(person.deathPlace) : ""}</p>`);
    if (person.notes) details.push(`<p>${escapeHtml(person.notes)}</p>`);
  } else {
    details.push(`<p>Living — name and relationship only.</p>`);
  }
  $("drawer-body").innerHTML = `
    <p class="eyebrow">${person.living ? "Living" : "Deceased"}${person.likely ? " · likely" : ""}</p>
    <h2>${escapeHtml(person.name)}</h2>
    <p>${escapeHtml(person.rel || "Family member")}</p>
    ${details.join("")}
    <h3>Parents</h3>
    <div class="kin">${parents.map(chip).join("") || "<span>None listed</span>"}</div>
    <h3>Spouse</h3>
    <div class="kin">${spouses.map(chip).join("") || "<span>None listed</span>"}</div>
    <h3>Children</h3>
    <div class="kin">${children.map(chip).join("") || "<span>None listed</span>"}</div>
    <h3>Siblings</h3>
    <div class="kin">${siblings.map(chip).join("") || "<span>None listed</span>"}</div>
  `;
  $("drawer").hidden = false;
  $("drawer-backdrop").hidden = false;
  $("drawer-body").querySelectorAll("[data-person]").forEach((btn) => {
    btn.addEventListener("click", () => openPerson(btn.dataset.person));
  });
}

function closeDrawer() {
  $("drawer").hidden = true;
  $("drawer-backdrop").hidden = true;
}

function fillSelects() {
  const branchOptions = Object.entries(BRANCH_LABELS).map(([value, label]) => `<option value="${value}">${label}</option>`).join("");
  $("branch-filter").innerHTML = branchOptions;
  $("dir-branch").innerHTML = branchOptions;
  const gens = [...new Set(state.tree.people.map((p) => p.generation))].sort((a, b) => a - b);
  $("generation-filter").innerHTML = `<option value="all">All generations</option>` + gens.map((g) => `<option value="${g}">${GEN_LABELS[String(g)] || g}</option>`).join("");
  const options = state.tree.people
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((p) => `<option value="${p.id}">${escapeHtml(p.name)}</option>`)
    .join("");
  $("connected-id").innerHTML = options;
  $("connected-id").value = "tim";
  $("edit-person").innerHTML = options;
  $("admin-person-select").innerHTML = options;
  $("new-connected").innerHTML = `<option value="">Choose a person</option>` + options;
}

function renderDirectory() {
  const q = $("dir-search").value.trim().toLowerCase();
  const branch = $("dir-branch").value;
  const groups = new Map();
  for (const person of state.tree.people) {
    if (branch !== "all" && person.branch !== branch) continue;
    const hay = [person.name, person.rel, ...(person.aliases || [])].join(" ").toLowerCase();
    if (q && !hay.includes(q)) continue;
    if (!groups.has(person.branch)) groups.set(person.branch, []);
    groups.get(person.branch).push(person);
  }
  $("directory").innerHTML = [...groups.entries()].map(([branchId, people]) => `
    <section class="branch-block">
      <h2>${escapeHtml(BRANCH_LABELS[branchId] || branchId)}</h2>
      <div class="person-list">
        ${people.map((p) => `
          <button class="person-chip" data-person="${p.id}">
            <strong>${escapeHtml(p.name)}${p.likely ? " *" : ""}</strong>
            <small>${escapeHtml(p.rel || "")}${p.living ? "" : years(p) ? " · " + escapeHtml(years(p)) : ""}</small>
          </button>
        `).join("")}
      </div>
    </section>
  `).join("") || "<p>No matching people.</p>";
  $("directory").querySelectorAll("[data-person]").forEach((btn) => {
    btn.addEventListener("click", () => openPerson(btn.dataset.person));
  });
}

function renderNotes() {
  const notes = state.notes;
  $("notes").innerHTML = `
    <article><p>${escapeHtml(notes.intro)}</p></article>
    ${notes.sections.map((section) => `
      <article>
        <h2>${escapeHtml(section.title)}</h2>
        ${section.body.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
      </article>
    `).join("")}
    <article>
      <h2>Sources</h2>
      <ul class="source-list">
        ${notes.sources.map((s) => `<li><a href="${escapeHtml(s.href)}" target="_blank" rel="noopener">${escapeHtml(s.title)}</a></li>`).join("")}
      </ul>
    </article>
  `;
}

function setView(view) {
  state.view = view;
  document.querySelectorAll(".view").forEach((el) => el.classList.toggle("active", el.id === "view-" + view));
  document.querySelectorAll(".tabs button").forEach((btn) => btn.classList.toggle("active", btn.dataset.view === view));
  if (view === "tree") renderTree();
  if (view === "directory") renderDirectory();
  if (view === "notes") renderNotes();
  if (view === "admin") refreshAdmin();
}

function livingSelected(form) {
  return form.querySelector('input[name="living"]:checked').value === "living";
}

function syncSuggestFields() {
  const form = $("suggest-form");
  const type = $("suggest-type").value;
  $("add-fields").hidden = type !== "add";
  $("edit-fields").hidden = type !== "edit";
  $("deceased-fields").hidden = livingSelected(form);
}

async function refreshAdmin() {
  const session = await api("/api/admin/session");
  state.admin = session.authenticated;
  $("admin-login").hidden = session.authenticated;
  $("admin-app").hidden = !session.authenticated;
  if (!session.configured) {
    $("admin-login-status").textContent = "Admin is locked until the admin passcode is set.";
    $("admin-login-status").className = "status err";
  }
  if (!session.authenticated) return;
  const pending = await api("/api/admin/submissions?status=pending");
  $("pending-list").innerHTML = pending.submissions.map(renderSubmission).join("") || "<p>No pending submissions.</p>";
  $("pending-list").querySelectorAll("[data-approve]").forEach((btn) => btn.addEventListener("click", () => review(btn.dataset.approve, "approve")));
  $("pending-list").querySelectorAll("[data-edit]").forEach((btn) => btn.addEventListener("click", () => review(btn.dataset.edit, "edit")));
  $("pending-list").querySelectorAll("[data-reject]").forEach((btn) => btn.addEventListener("click", () => review(btn.dataset.reject, "reject")));
  const history = await api("/api/admin/history");
  $("history-list").innerHTML = history.history.map((item) => `
    <div class="review-card"><strong>${escapeHtml(item.action)}</strong><p>${escapeHtml(item.summary)}</p><small>${escapeHtml(item.created_at)}</small></div>
  `).join("") || "<p>No history yet.</p>";
  fillAdminPerson();
}

function renderSubmission(sub) {
  const p = sub.payload;
  const target = p.connectedId || p.personId;
  const targetPerson = peopleById().get(target);
  return `
    <article class="review-card">
      <strong>${sub.type === "add" ? "Add" : "Edit"} · ${escapeHtml(p.fullName)}</strong>
      <p>Submitted by ${escapeHtml(sub.submittedBy)} · ${escapeHtml(sub.createdAt)}</p>
      <p>${escapeHtml(p.relationship || p.relationshipLabel || "")} ${targetPerson ? "· " + escapeHtml(targetPerson.name) : ""}</p>
      <p>${p.living ? "Living — name and relationship only" : escapeHtml([p.birthYear, p.deathYear, p.sourceNote].filter(Boolean).join(" · "))}</p>
      <p>${escapeHtml(sub.note || "")}</p>
      <div class="row-actions">
        <button type="button" data-approve="${sub.id}">Approve</button>
        <button type="button" data-edit="${sub.id}">Edit & approve</button>
        <button type="button" data-reject="${sub.id}">Reject</button>
      </div>
    </article>
  `;
}

async function review(id, action) {
  if (action === "reject") {
    const reviewNote = prompt("Optional note for this rejection:") || "";
    await api(`/api/admin/submissions/${id}/reject`, { method: "POST", body: JSON.stringify({ reviewNote }) });
  } else if (action === "edit") {
    const fullName = prompt("Corrected full name:");
    if (!fullName) return;
    await api(`/api/admin/submissions/${id}/approve`, { method: "POST", body: JSON.stringify({ payload: { fullName } }) });
  } else {
    await api(`/api/admin/submissions/${id}/approve`, { method: "POST", body: JSON.stringify({}) });
  }
  await reloadTree();
  await refreshAdmin();
}

function fillAdminPerson() {
  const person = peopleById().get($("admin-person-select").value);
  if (!person) return;
  $("admin-name").value = person.name;
  $("admin-rel").value = person.rel || "";
  $("admin-living").checked = person.living;
  $("admin-detail-fields").hidden = person.living;
  $("admin-birth").value = person.birth || "";
  $("admin-death").value = person.death || "";
  $("admin-notes").value = person.notes || "";
}

async function reloadTree() {
  state.tree = await api("/api/tree");
  fillSelects();
  renderTree();
  renderDirectory();
}

function bindTreeGestures() {
  const stage = $("tree-stage");
  stage.addEventListener("pointerdown", (event) => {
    if (event.target.closest(".card")) return;
    state.dragging = true;
    state.lastX = event.clientX;
    state.lastY = event.clientY;
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener("pointermove", (event) => {
    if (!state.dragging) return;
    state.x += event.clientX - state.lastX;
    state.y += event.clientY - state.lastY;
    state.lastX = event.clientX;
    state.lastY = event.clientY;
    applyTransform();
  });
  stage.addEventListener("pointerup", () => { state.dragging = false; });
  stage.addEventListener("wheel", (event) => {
    event.preventDefault();
    const next = Math.min(1.8, Math.max(0.18, state.scale * (event.deltaY < 0 ? 1.08 : 0.92)));
    state.scale = next;
    applyTransform();
  }, { passive: false });
}

async function boot() {
  state.tree = await api("/api/tree");
  state.notes = await api("/api/notes");
  fillSelects();
  renderTree();
  renderDirectory();
  renderNotes();
  readableTree();
  bindTreeGestures();

  document.querySelectorAll(".tabs button").forEach((btn) => btn.addEventListener("click", () => setView(btn.dataset.view)));
  $("tree-search").addEventListener("input", () => { renderTree(); readableTree(); });
  $("branch-filter").addEventListener("change", () => { renderTree(); readableTree(); });
  $("generation-filter").addEventListener("change", () => { renderTree(); readableTree(); });
  $("dir-search").addEventListener("input", renderDirectory);
  $("dir-branch").addEventListener("change", renderDirectory);
  $("zoom-in").addEventListener("click", () => { state.scale = Math.min(1.8, state.scale * 1.15); applyTransform(); });
  $("zoom-out").addEventListener("click", () => { state.scale = Math.max(0.18, state.scale / 1.15); applyTransform(); });
  $("zoom-fit").addEventListener("click", fitTree);
  $("drawer-close").addEventListener("click", closeDrawer);
  $("drawer-backdrop").addEventListener("click", closeDrawer);

  $("suggest-type").addEventListener("change", syncSuggestFields);
  $("suggest-form").addEventListener("change", syncSuggestFields);
  $("suggest-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.target;
    const living = livingSelected(form);
    const body = {
      type: form.type.value,
      connectedId: form.connectedId.value,
      relationship: form.relationship.value,
      personId: form.personId.value,
      relationshipLabel: form.relationshipLabel.value,
      fullName: form.fullName.value,
      living,
      birthYear: living ? "" : form.birthYear.value,
      deathYear: living ? "" : form.deathYear.value,
      sourceNote: living ? "" : form.sourceNote.value,
      submittedBy: form.submittedBy.value,
      note: form.note.value,
    };
    try {
      const result = await api("/api/submissions", { method: "POST", body: JSON.stringify(body) });
      $("suggest-status").textContent = result.message || "Submitted for Tim's review";
      $("suggest-status").className = "status ok";
      form.reset();
      syncSuggestFields();
    } catch (err) {
      $("suggest-status").textContent = err.message;
      $("suggest-status").className = "status err";
    }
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
  $("admin-person-select").addEventListener("change", fillAdminPerson);
  $("admin-living").addEventListener("change", () => {
    $("admin-detail-fields").hidden = $("admin-living").checked;
  });
  $("admin-person-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const living = $("admin-living").checked;
    await api("/api/admin/people/" + $("admin-person-select").value, {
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
    fillAdminPerson();
  });
  $("admin-delete").addEventListener("click", async () => {
    const id = $("admin-person-select").value;
    if (!confirm("Remove this person from the live tree?")) return;
    await api("/api/admin/people/" + id, { method: "DELETE" });
    await reloadTree();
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
}

boot().catch((err) => {
  document.body.insertAdjacentHTML("afterbegin", `<p class="status err">Could not load the family tree. ${escapeHtml(err.message)}</p>`);
});
