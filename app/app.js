/* Fabric reference architecture map: data-driven renderer.
   platform.yaml holds the shared platform, teams, consumers, and cloud services.
   architectures/<ref>.yaml holds sources, agents, paths, arrows, and notes of one reference architecture. */

// A selected path in the reduced view needs less room, so it can be shown larger
const CANVAS_FULL = 1760, CANVAS_PATH = 1500;
const canvasW = () => (state.view === "simple" && selected() ? CANVAS_PATH : CANVAS_FULL);
// Phones get one column at full size without arrows. Keep the query in sync with styles.css.
const PHONE = matchMedia("(max-width: 700px), (max-height: 500px) and (pointer: coarse)");

/* Small line icons, 24x24 viewBox, stroke only */
const ICONS = {
  pipeline: '<path d="M3 7h6v4H3zM15 13h6v4h-6zM9 9h3v6h3"/>',
  stream: '<path d="M3 8c3-3 6 3 9 0s6 3 9 0M3 16c3-3 6 3 9 0s6 3 9 0"/>',
  device: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 17h2"/>',
  factory: '<path d="M3 21V10l6 4V10l6 4V5h6v16z"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  mirror: '<path d="M12 3v18M8 7H4v10h4M16 7h4v10h-4"/>',
  app: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/>',
  link: '<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  flow: '<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.5 6H14a4 4 0 0 1 4 4v5.5"/>',
  hub: '<circle cx="12" cy="12" r="3"/><path d="M12 3v6M12 15v6M3 12h6M15 12h6"/>',
  agent: '<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  spark: '<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>',
  ontology: '<circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="M11 7l-5 9M13 7l5 9M7.5 18h9"/>',
  graph: '<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="8" r="2.5"/><circle cx="9" cy="18" r="2.5"/><path d="M8 7l8 1M7 8l1.5 7.5M16.5 10l-6 6"/>',
  model: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  chart: '<path d="M3 20h18M6 16v-5M11 16V7M16 16v-8M21 16v-3"/>',
  catalog: '<path d="M4 5a2 2 0 0 1 2-2h12v18H6a2 2 0 0 1-2-2z"/><path d="M8 7h6M8 11h6"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
  domain: '<rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="8" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/><rect x="13" y="13" width="8" height="8" rx="1"/>',
  lineage: '<circle cx="5" cy="12" r="2.5"/><circle cx="19" cy="5" r="2.5"/><circle cx="19" cy="19" r="2.5"/><path d="M7.5 12H12l5-6M12 12l5 6"/>',
  lake: '<path d="M2 15c3-2 5 2 8 0s5 2 8 0 3-1 4-1M2 19c3-2 5 2 8 0s5 2 8 0 3-1 4-1M12 3l4 6H8z"/>',
  warehouse: '<path d="M3 21V9l9-5 9 5v12M7 21v-8h10v8M7 17h10"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  db: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  code: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5M3 17l9 5 9-5"/>',
  brain: '<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 6 1V5a3 3 0 0 0-3-1zM15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-6 1"/>',
  function: '<path d="M14 4h-2a3 3 0 0 0-3 3v13M6 11h7M15 13l5 6M20 13l-5 6"/>',
  api: '<path d="M4 12h4l2-5 4 10 2-5h4"/>',
  map: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14"/>',
  person: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
  table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v16"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>',
  share: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.3 11l7.4-4M8.3 13l7.4 4"/>',
  gauge: '<path d="M4 18a8 8 0 1 1 16 0M12 18l4-6"/>',
  erp: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 8h10M7 12h10M7 16h6"/>',
  tool: '<path d="M14 6a4 4 0 0 0 5 5l-9 9-3-3 9-9a4 4 0 0 1-2-2z"/>',
  check: '<path d="M4 12l5 5L20 6"/>',
  file: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>',
  doc: '<path d="M6 3h8l4 4v14H6z"/><path d="M9 12h6M9 16h6"/>',
  image: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 8"/>',
  partner: '<path d="M3 12l4-4 5 3 5-3 4 4-9 7z"/>',
  tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="8" cy="8" r="1.5"/>',
  cart: '<path d="M3 4h3l2 11h11l2-8H7"/><circle cx="9" cy="19" r="1.5"/><circle cx="18" cy="19" r="1.5"/>',
  cloud: '<path d="M7 18a5 5 0 1 1 1-9.9A6 6 0 0 1 19 10a4 4 0 0 1-1 8z"/>',
  bank: '<path d="M3 10l9-6 9 6M5 10v8M10 10v8M14 10v8M19 10v8M3 20h18"/>',
  card: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18M7 15h4"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>',
  plug: '<path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c.8-3.5 3.5-5 7-5s6.2 1.5 7 5M16 4a3.5 3.5 0 0 1 0 7M18 15c2 .6 3.4 2.2 4 5"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
};
const icon = (name, cls = "") =>
  `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ICONS.app}</svg>`;

const state = { manifest: [], plat: null, explain: {}, details: {}, waf: {}, chooser: {}, qs: [], arch: null, ref: null, view: "simple", tab: "map", dtab: "over", sel: null, zoom: 0, index: new Map(), back: false, glossaryQ: "", visuals: { scenes: {}, demos: [] }, tour: null };
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

async function loadYaml(path) {
  const res = await fetch(path, { cache: "no-store" });
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  return jsyaml.load(await res.text());
}

/* ---------- Index: every clickable thing by id ---------- */
function buildIndex() {
  const idx = new Map();
  const add = (kind, item, extra = {}) => idx.set(item.id, { kind, item, ...extra });
  const P = state.plat;
  P.external_ingestion.forEach((g) => g.items.forEach((i) => add("ext", i, { group: g.group })));
  Object.entries(P.platform).forEach(([sec, s]) => {
    (s.items || []).forEach((i) => add("plat", i, { group: s.title, sec }));
    (s.groups || []).forEach((g) => g.items.forEach((i) => add("plat", i, { group: `${s.title} · ${g.group}`, sec })));
  });
  P.teams.forEach((g) => g.items.forEach((i) => add("team", i, { group: g.group })));
  P.consumers.forEach((g) => g.items.forEach((i) => add("cons", i, { group: g.group })));
  if (state.arch.consumers_extra) state.arch.consumers_extra.items.forEach((i) => add("cons", i, { group: state.arch.consumers_extra.group }));
  P.cloud.forEach((g) => g.items.forEach((i) => add("cloud", i, { group: g.group })));
  state.arch.sources.forEach((g) => g.items.forEach((i) => add("source", i, { group: g.group })));
  state.arch.agents.forEach((u) => add("uc", u, { agent: true }));
  state.arch.use_cases.forEach((u) => add("uc", u));
  state.index = idx;
}
const get = (id) => state.index.get(id);
const wlColor = (wl) => state.plat.workloads[wl]?.color || "var(--pc)";
const selected = () => (state.sel ? get(state.sel)?.item : null);

/* ---------- Main path and article notes ---------- */
const mainPath = () => state.arch.main?.path || null;
const updatesFor = (id) => (state.arch.updates || []).filter((x) => x.items.includes(id));
// Components an article offers as an option or alternative. Their note starts with that word.
const isAlternative = (id) => /^(Alternative|Optional):/.test(state.arch.notes?.[id] || "");

/* ---------- URL state ---------- */
function readParams() {
  const p = new URLSearchParams(location.search);
  state.ref = p.get("ref") || state.manifest[0].id;
  state.view = p.get("view") === "detailed" ? "detailed" : "simple";
  state.tab = ["waf", "design", "notes"].includes(p.get("tab")) ? p.get("tab") : "map";
  // Without "uc" the main path opens. "uc=none" shows the whole architecture.
  state.sel = p.get("uc");
  state.part = ["steps", "decisions", "quality", "governance", "example"].includes(p.get("part")) ? p.get("part") : "steps";
  // Highlighted Well-Architected pillar, none by default
  state.qs = (p.get("q") || "").split(",").filter(Boolean);
  const t = p.get("theme");
  if (t === "light" || t === "dark") document.documentElement.dataset.theme = t;
}
function writeParams() {
  const p = new URLSearchParams();
  p.set("ref", state.ref);
  if (state.tab !== "map") p.set("tab", state.tab);
  if (state.tab === "design" && state.part !== "steps") p.set("part", state.part);
  if (state.view !== "simple") p.set("view", state.view);
  if (state.sel !== mainPath()) p.set("uc", state.sel || "none");
  if (state.qs.length) p.set("q", state.qs.join(","));
  const t = document.documentElement.dataset.theme;
  if (t) p.set("theme", t);
  history.replaceState(null, "", `?${p}`);
}

/* ---------- Building blocks ---------- */
function tile(item, opts = {}) {
  const color = opts.color || (item.wl ? wlColor(item.wl) : "var(--pc)");
  const sub = opts.sub ?? item.sub;
  const right = item.mode ? `<span class="modes">${item.mode.map((m) => `<i class="mode ${m}" title="${m}"></i>`).join("")}</span>` : "";
  const pv = item.preview ? `<em class="pvt">Preview</em>` : "";
  return `<button class="tile" data-id="${esc(item.id)}" style="--wc:${color}" title="${esc(item.name)}">
    <span class="ic">${icon(item.icon)}</span>
    <span class="tx"><span class="nm">${esc(item.name)}${item.preview ? '<i class="pvdot" title="Preview"></i>' : ""}</span>${sub || pv ? `<span class="sb">${pv}${esc(sub || "")}</span>` : ""}</span>${right}</button>`;
}
function groups(list, cols = "") {
  return list.map((g) => `<div class="grp"><div class="grp-name">${esc(g.group)}</div>
    <div class="tiles ${cols}">${g.items.map((i) => tile(i)).join("")}</div></div>`).join("");
}
function panel(cls, title, ic, body, hint = "") {
  return `<section class="panel ${cls}"><div class="ph"><span class="badge-ic">${icon(ic)}</span><h2>${esc(title)}</h2>${hint ? `<span class="hint">${esc(hint)}</span>` : ""}</div>${body}</section>`;
}

function renderPlatform() {
  const P = state.plat.platform;
  // Phases run left to right like the architecture pattern in the Well-Architected guidance for Fabric.
  const head = (key, n) => `<h3>${n ? `<span class="pn">${n}</span>` : ""}${esc(P[key].title)}</h3><p class="hint">${esc(P[key].hint)}</p>`;
  const tiles = (list, cols = "one") => `<div class="tiles ${cols}">${list.map((i) => tile(i)).join("")}</div>`;
  const sec = (key, cls, n = 0, cols = "one") => `<div class="sec ${cls}">${head(key, n)}${tiles(P[key].items, cols)}</div>`;
  const grps = (key) => P[key].groups.map((g) => `<div class="grp"><div class="grp-name">${esc(g.group)}</div>${tiles(g.items)}</div>`).join("");
  const s = P.store, o = P.onelake;
  const store = `<div class="sec store">${head("store", 2)}<div class="cols">${grps("store")}</div>
    <div class="medallion"><div class="med-label">Medallion layers</div><div class="med-row">${s.medallion.map((m, i) => `${i ? '<span class="to">→</span>' : ""}<button class="medal ${m.name.toLowerCase()}" data-medal="${i}" title="See an example"><b>${esc(m.name)}</b><span>${esc(m.sub)}</span></button>`).join("")}</div></div></div>`;
  const serve = `<div class="sec serve">${head("serve", 4)}${grps("serve")}</div>`;
  const lake = `<div class="onelake"><b>${esc(o.title)}</b><span>${esc(o.hint)}</span><div class="chips">${o.formats.map((x) => x.learn ? `<a class="chip" href="${esc(x.learn)}" target="_blank" rel="noopener">${esc(x.name)}</a>` : `<span class="chip">${esc(x.name)}</span>`).join("")}</div></div>`;
  return `<section class="panel p-plat" id="p-plat">
    <div class="plat-banner"><strong>Microsoft Fabric</strong><span>One SaaS platform for data, analytics, and AI</span></div>
    <div class="plat-grid"><div class="xc-band cop">${sec("assist", "assist")}</div>${sec("ingest", "ingest", 1)}${store}${sec("model", "model", 3)}${serve}${lake}
      <div class="xc-band">${sec("governance", "gov", 0, "auto")}</div></div>
  </section>`;
}

function render() {
  const P = state.plat, A = state.arch;
  const cons = A.consumers_extra ? P.consumers.concat([A.consumers_extra]) : P.consumers;
  const html = [
    `<div class="left">
      ${panel("p-sources", "Sources", "db", groups(A.sources), A.name)}
      ${panel("p-ext", "External ingestion", "plug", groups(P.external_ingestion), "Outside Fabric")}
    </div>`,
    renderPlatform(),
    panel("p-cons", "Consumers", "share", groups(cons, "one"), "Where the results are used"),
    panel("p-cloud", "Azure & integrations", "cloud", `<div class="tiles three" style="gap:14px">${P.cloud.map((g) =>
      `<div class="grp"><div class="grp-name">${esc(g.group)}</div><div class="tiles one">${g.items.map((i) => tile(i)).join("")}</div></div>`).join("")}</div>`),
    `<svg class="wires" id="wires" aria-hidden="true"><defs>
      <marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--wire)"/></marker>
      <marker id="arrh" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--hot)"/></marker>
    </defs><g id="wire-g"></g></svg>`,
  ];
  const canvas = $("#canvas");
  canvas.className = `canvas ${state.view === "simple" || PHONE.matches ? "simple" : ""}`;
  canvas.innerHTML = html.join("");
  renderLegend();
  renderSubnav();
  renderInfo();
  applyFocus();
  fit();
  writeParams();
}

function renderLegend() {
  const w = state.plat.workloads;
  const keys = ["df", "ol", "de", "dw", "rti", "ds", "db", "iq", "pbi"];
  $("#legend").innerHTML = keys.map((k) => `<span><i style="background:${w[k].color}"></i>${esc(w[k].name)}</span>`).join("")
    + `<span><i class="mode stream" style="border-radius:50%"></i>Stream</span><span><i class="mode batch" style="border-radius:50%"></i>Batch</span><span><i class="mode cdc" style="border-radius:50%"></i>CDC</span><span><i class="lg-alt"></i>Option or alternative in the article</span>`
    + ((state.arch.updates || []).length ? `<span><i class="lg-upd">!</i>Article vs. today</span>` : "");
}

/* ---------- Use case focus ---------- */
function pathIds(u) {
  if (u.uses) return new Set([u.id, ...u.uses]);
  const ids = new Set(u.stages.flat());
  // Sources pull in the external ingestion helpers that this path really uses
  u.stages[0].forEach((id) => (get(id)?.item.via || []).forEach((v) => { if (u.links.some((l) => l.split(" ")[2] === v)) ids.add(v); }));
  return ids;
}
// Items whose data lives in OneLake. A path that touches one of them runs through OneLake.
const ONELAKE = ["mirroring", "openmirroring", "shortcut", "lakehouse", "warehouse", "eventhouse", "sqldb"];
const onelakeIds = (u) => [...new Set(u.stages.flat())].filter((id) => ONELAKE.includes(id));
const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
// Ids that belong to the selected reference architecture.
function archScope() {
  const a = state.arch;
  if (!a.scope) return null;
  const ids = new Set(a.scope);
  a.sources.forEach((g) => g.items.forEach((i) => { ids.add(i.id); (i.via || []).forEach((v) => ids.add(v)); }));
  a.agents.concat(a.use_cases).forEach((u) => u.stages.flat().forEach((x) => ids.add(x)));
  return ids;
}
function applyFocus() {
  const u = selected();
  const canvas = $("#canvas");
  canvas.classList.toggle("focus", !!u);
  canvas.classList.toggle("team-focus", !!u?.uses);
  const ids = u ? pathIds(u) : null;
  canvas.querySelectorAll(".tile").forEach((el) => el.classList.toggle("on", !!ids && ids.has(el.dataset.id)));
  const store = u?.stages ? onelakeIds(u) : [];
  canvas.querySelector(".sec.store")?.classList.toggle("on", store.length > 0);
  // Medallion is an optional pattern: only paths that refine data through layers light it up
  // Each path names the layers it really uses. A trailing "?" marks a layer the source calls optional.
  const layers = (u?.medallion || []).map((x) => ({ name: x.replace("?", ""), opt: x.endsWith("?") }));
  canvas.querySelector(".medallion")?.classList.toggle("on", layers.length > 0);
  canvas.querySelectorAll(".medallion .medal").forEach((m) => {
    const hit = layers.find((x) => m.classList.contains(x.name));
    m.classList.toggle("on", !!hit && !hit.opt);
    m.classList.toggle("opt", !!hit && hit.opt);
  });
  const scope = archScope();
  // Cross-cutting tiles apply to every path: governance, Copilot, identity, and operations.
  // In a reference architecture, operations the article does not name show as recommended, not out of scope.
  canvas.querySelectorAll(".tile").forEach((el) => {
    const e = get(el.dataset.id), it = e?.item || {};
    const inScope = !scope || scope.has(el.dataset.id) || !!it.always;
    const cross = !!(el.closest(".xc-band") || it.always || it.practice);
    el.classList.toggle("oos", !inScope && !it.practice && e?.kind !== "team");
    el.classList.toggle("rec", !inScope && !!it.practice);
    el.classList.toggle("xc", cross && inScope);
  });
  // Step numbers on the path, dotted borders for options, and a marker where the article differs from today
  canvas.querySelectorAll(".tile").forEach((el) => {
    const id = el.dataset.id;
    const n = u?.stages ? u.stages.findIndex((st) => st.includes(id)) + 1 : 0;
    el.querySelector(".stepno")?.remove();
    if (n) el.insertAdjacentHTML("beforeend", `<span class="stepno" title="Step ${n}">${n}</span>`);
    el.querySelector(".upd")?.remove();
    if (updatesFor(id).length) el.insertAdjacentHTML("beforeend", '<span class="upd" title="Article vs. today">!</span>');
    el.classList.toggle("alt-opt", isAlternative(id));
  });
  canvas.querySelectorAll(".xc-band").forEach((b) => b.classList.toggle("on", !!u?.stages));
  canvas.querySelector(".p-cloud")?.classList.toggle("xc-on", !!u?.stages);
  // A selected Well-Architected pillar marks the components that support it
  const qs = pillars();
  canvas.classList.toggle("lens", qs.length > 0);
  canvas.querySelectorAll(".tile").forEach((el) => {
    el.querySelector(".qdots")?.remove();
    const hits = qs.filter((p) => p.items?.[el.dataset.id]);
    el.classList.toggle("qhit", hits.length > 0);
    if (!hits.length) return;
    el.style.setProperty("--qc", hits.length === 1 ? hits[0].color : "var(--accent)");
    el.insertAdjacentHTML("beforeend", `<span class="qdots" aria-hidden="true">${hits.map((p) => `<i style="background:${p.color}" title="${esc(p.name)}"></i>`).join("")}</span>`);
  });
  renderPathbar(u);
}
/* ---------- Above the map: pick a data flow or an agent, then see what it does ---------- */
function renderPathbar(u) {
  const a = state.arch, main = mainPath(), qs = pillars();
  const chip = (x) => `<button class="uc-chip ${x.id === main ? "main" : ""}" data-uc="${esc(x.id)}" aria-pressed="${state.sel === x.id}">${esc(x.name)}${x.id === main ? "<em>Start here</em>" : ""}</button>`;
  const row = (cls, ic, title, list, extra = "") => list.length ? `<div class="pick-row ${cls}"><span class="pick-l">${icon(ic)}${title}</span><div class="chips-row">${list.map(chip).join("")}${extra}</div></div>` : "";
  const title = !u ? a.name : u.uses ? `What ${u.name.toLowerCase().replace(/^bi /, "BI ")} work with` : u.name;
  const layers = u?.medallion ? u.medallion.map((x) => cap(x.replace("?", "")) + (x.endsWith("?") ? " (optional)" : "")).join(" → ") : "";
  const hits = qs.length ? [...document.querySelectorAll("#canvas .tile.qhit")].filter((t) => u ? t.classList.contains("on") : !t.classList.contains("oos")).length : 0;
  const opt = (v, label, on) => `<option value="${esc(v)}" ${on ? "selected" : ""}>${esc(label)}</option>`;
  $("#pathbar").innerHTML = `
    ${row("p-flows", "flow", "Data flows", a.use_cases, `<button class="uc-chip clear" data-uc="" aria-pressed="${!u}">Whole architecture</button>`)}
    ${row("p-agents", "agent", "AI agents", a.agents)}
    <div class="now"><div class="now-t"><h2>${esc(title)}</h2><p>${esc(u ? u.summary : a.description)}${layers ? ` <span class="layers">Layers: ${esc(layers)}</span>` : ""}</p>
      ${qs.length ? `<p class="lens-line" style="--qc:${qs[0].color}"><i></i>${esc(qs.map((q) => q.name).join(", "))}: ${hits} marked ${hits === 1 ? "component supports" : "components support"} it${u ? " here" : ""}. <button data-tabto="waf">Read the notes</button></p>` : ""}</div>
      ${u?.stages ? '<button class="walk" data-tour="0">▶ Walk me through</button>' : ""}</div>
    <div class="tools"><span class="seg view" role="group" aria-label="View">
        <button data-view="simple" aria-pressed="${state.view === "simple"}" title="Show only what is used">Only what is used</button><button data-view="detailed" aria-pressed="${state.view === "detailed"}" title="Show the other components dimmed">All of Fabric</button></span>
      <label class="sel">Role <select data-pick="team">${opt("", "Any", !u?.uses)}${state.plat.teams.map((g) => `<optgroup label="${esc(g.group)}">${g.items.map((t) => opt(t.id, t.name, state.sel === t.id)).join("")}</optgroup>`).join("")}</select></label>
      <label class="sel">Pillar <select data-pick="pillar">${opt("", "None", !qs.length)}${state.waf.pillars.map((p) => opt(p.id, p.name, qs[0]?.id === p.id)).join("")}</select></label>
      <span class="seg zoom" role="group" aria-label="Zoom"><button data-zoom="-1" aria-label="Zoom out">−</button><button data-zoom="0" aria-label="Fit to width">Fit</button><button data-zoom="1" aria-label="Zoom in">+</button></span></div>`;
}
const cap = (x) => x[0].toUpperCase() + x.slice(1);

/* ---------- Three views per architecture: map, Well-Architected, article vs. today ---------- */
function renderSubnav() {
  const a = state.arch, upd = (a.updates || []).length;
  const tab = (id, label) => `<button data-tabto="${id}" aria-pressed="${state.tab === id}">${label}</button>`;
  $("#subnav").innerHTML = tab("map", "Map")
    + tab("waf", `Well-Architected<span class="dots5" aria-hidden="true">${state.waf.pillars.map((p) => `<i class="${a.waf?.[p.id]?.length ? "" : "no"}" style="--qc:${p.color}"></i>`).join("")}</span>`)
    + tab("design", "Design guide")
    + (upd ? tab("notes", `Article vs. today<b class="cnt">${upd}</b>`) : "")
    + (a.source ? `<a class="based-on" href="${esc(a.source.url)}" target="_blank" rel="noopener" title="${esc(a.source.title)}">Microsoft article ↗</a>` : "");
}
function setTab(tab) {
  state.tab = tab === "notes" && !(state.arch.updates || []).length ? "map" : tab;
  renderSubnav();
  renderInfo();
  writeParams();
  if (state.tab === "map") fit();
}
function renderInfo() {
  if (state.tab === "notes" && !(state.arch.updates || []).length) state.tab = "map";
  const onMap = state.tab === "map";
  $("#page-map").hidden = !onMap;
  $("#page-info").hidden = onMap;
  $("#page-info").innerHTML = state.tab === "waf" ? wafPage() : state.tab === "design" ? designPage() : state.tab === "notes" ? notesPage() : "";
}
const guidePoint = (x) => `<div class="wa-g"><b>${esc(x.area)}</b><p>${esc(x.text)} ${learnLink(x.learn)}</p></div>`;
// Design methodology of the Fabric guidance, with the matching parts of the open architecture.
function methodHtml() {
  const m = state.waf.intro, scope = archScope(), main = state.arch.use_cases.find((u) => u.id === mainPath());
  const here = (id) => get(id) && (!scope || scope.has(id) || get(id).item.always);
  return `<section class="wa-m"><h3>Design methodology</h3><p class="from">Come back to these four steps when a decision is hard. ${state.arch.guide ? "" : "Not from this article. "}Based on the Well-Architected Framework: ${learnLink(`${m.learn}#design-methodology`, "Design methodology for Fabric")}</p>
    <ol>${m.method.map((x) => `<li><b>${esc(x.area)}</b><p>${esc(x.text)}</p><div class="links">${x.main_path && main ? `<button data-uc="${esc(main.id)}">Show the main flow on the map</button>` : ""}${linkBtns((x.items || []).filter(here))}</div></li>`).join("")}</ol>
    <details class="wa-t"><summary>Common challenges with Fabric</summary>${m.challenges.map(guidePoint).join("")}</details></section>`;
}
function wafPage() {
  const a = state.arch, scope = archScope();
  const has = (p) => a.waf?.[p.id] || [];
  const covered = state.waf.pillars.filter((p) => has(p).length && !a.waf_from?.[p.id]).length;
  const other = state.waf.pillars.filter((p) => a.waf_from?.[p.id]).map((p) => p.name);
  return `<h2>Well-Architected pillars in ${esc(a.name)}</h2>
    <p class="lead">${a.guide ? "This pattern comes from the Well-Architected guidance itself." : covered === 5 ? "The article has notes on all five pillars." : `The article has sections on ${covered} of the five pillars${other.length ? ` and mentions ${other.join(" and ")} in other places` : ""}.`} The points below are a summary in our words.</p>
    ${methodHtml()}
    <nav class="wa-nav" aria-label="Pillars">${state.waf.pillars.map((p) => `<button data-jump="wa-${p.id}" class="${has(p).length ? "" : "no"}" style="--qc:${p.color}"><i></i>${esc(p.short)}<span>${has(p).length ? `${has(p).length} ${has(p).length === 1 ? "point" : "points"}` : "not covered"}</span></button>`).join("")}</nav>
    ${state.waf.pillars.map((p) => {
      const notes = has(p);
      const comps = Object.keys(p.items || {}).filter((id) => get(id) && (!scope || scope.has(id) || get(id).item.always));
      return `<section class="wa-row" id="wa-${p.id}" style="--qc:${p.color}"><div class="wa-h"><h3>${esc(p.name)}</h3><p>${esc(p.summary)}</p>
        <button class="wa-map" data-qmap="${esc(p.id)}">Show on the map</button></div>
      <div class="wa-b">${notes.length ? `<h4>${a.guide ? "In one sentence" : "From the article"}</h4><ul>${notes.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>${a.waf_from?.[p.id] ? `<p class="from">${esc(a.waf_from[p.id])}</p>` : ""}`
        : `<p class="none">The article has no section on this pillar. Open the general Fabric guidance instead.</p>`}
        <details><summary>General Fabric guidance</summary><p class="from">${a.guide ? "" : "Not from this article. "}Based on the Well-Architected Framework: ${learnLink(p.learn, `${p.name} for Fabric`)}</p>
          ${(p.guide || []).map((g) => `<details class="wa-t"><summary>${esc(g.title)}</summary>${g.points.map(guidePoint).join("")}
            <p class="q-src">${learnLink(`${p.learn}#${g.anchor}`, "Read this section")}</p></details>`).join("")}
          ${p.tradeoffs?.length ? `<details class="wa-t"><summary>Tradeoffs</summary><ul>${p.tradeoffs.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></details>` : ""}</details>
        <details><summary>Components that support it (${comps.length})</summary><div class="links">${comps.map((id) => `<button data-open="${esc(id)}" data-dtab="waf">${esc(get(id).item.name)}</button>`).join("")}</div></details></div></section>`;
    }).join("")}`;
}
/* ---------- Design guide: build order, decisions, quality and governance requirements ---------- */
const inScope = (id) => { const s = archScope(); return !!get(id) && (!s || s.has(id)); };
const PARTS = [["steps", "Steps"], ["decisions", "Trade-offs"], ["quality", "Quality"], ["governance", "Governance"], ["example", "Example"]];
function designPage() {
  const D = state.design, part = state.part;
  const chips = (ids) => linkBtns((ids || []).filter((id) => get(id)));
  const dq = (id) => D.decisions.find((d) => d.id === id);
  const copy = part === "steps" || part === "example" ? "" : `<button class="wa-map" data-copymd>Copy as a Markdown table</button>`;
  const body = {
    steps: () => `<p class="lead">A possible order of work. Each step leads to the matching part of this guide.</p>
      <ol class="dg-steps">${D.steps.map((s) => `<li><b>${esc(s.name)}</b><p>${esc(s.text)}</p><button data-part="${esc(s.to)}" ${s.d ? `data-dec="${esc(s.d)}"` : ""}>${esc(s.l ? s.l : s.d ? dq(s.d).q : PARTS.find(([k]) => k === s.to)[1] + " requirements")} →</button></li>`).join("")}</ol>`,
    decisions: () => `<p class="lead">${D.decisions.length} decisions shape a Fabric platform. Every option gives you something and costs you something.</p>
      ${D.decisions.map((d) => `<details class="dg-d" id="dg-${esc(d.id)}"><summary><b>${esc(d.q)}</b><span>${d.options.map((o) => esc(o.name)).join(" · ")}</span></summary>
        <p><b>What decides it:</b> ${esc(d.decides)}</p>
        <div class="dg-o">${d.options.map((o) => optionHtml(d, o, chips)).join("")}</div>${deepHtml(d)}</details>`).join("")}`,
    example: () => examplePage(D, dq),
    quality: () => `<p class="lead">Agree on a number for each requirement before you build. The targets below are made-up examples. Replace them with your own.</p>
      <div class="dg-r">${D.quality.map((r) => { const p = state.waf.pillars.find((x) => x.id === r.pillar);
        return `<section style="--qc:${p.color}"><span class="dg-k">${esc(p.name)}</span><h3>${esc(r.name)}</h3><p>${esc(r.ask)}</p>
          <p class="dg-e"><b>Example target</b>${esc(r.example)}</p><p><b>How to meet it</b><br>${esc(r.how)}</p>
          <div class="links">${chips(r.items)}</div><button class="dg-go" data-part="decisions" data-dec="${esc(r.d)}">Trade-off: ${esc(dq(r.d).q)}</button></section>`; }).join("")}</div>`,
    governance: () => `<p class="lead">Rules most organizations need, how Fabric helps to meet them, and where it stops. Laws and internal policies can demand more.</p>
      <div class="dg-r">${D.governance.map((r) => `<section style="--qc:#0f8f7e"><h3>${esc(r.name)}</h3><p>${esc(r.rule)}</p>
        <p><b>How to meet it</b><br>${esc(r.how)}</p><p class="dg-e"><b>Evidence</b>${esc(r.proof)}</p><p class="dg-l"><b>Limit</b>${esc(r.limit)}</p>${govHtml(r.name)}
        <div class="links">${chips(r.items)}</div><p class="q-src">${learnLink(r.learn)}</p></section>`).join("")}</div>`,
  }[part]();
  return `<h2>Design guide</h2>
    <nav class="dg-nav" aria-label="Parts of the design guide">${PARTS.map(([k, t]) => `<button data-part="${k}" aria-pressed="${k === part}">${t}</button>`).join("")}</nav>
    ${body}${copy ? `<p>${copy}</p>` : ""}
    <p class="from">The selection and the examples are suggestions of this project. The facts come from the linked Microsoft pages, checked on January 1, 2027. The guide is the same for every architecture. ${part === "decisions" ? `The tag "In this architecture" marks components that ${esc(state.arch.name)} uses.` : ""}</p>`;
}
/* Worked example: sizing and cost from a few measured numbers, then the environments */
const SKUS = [2, 4, 8, 16, 32, 64, 128, 256, 512, 1024, 2048, 4096, 8192];
// Direct Lake limits: [up to SKU, million rows per table, model size in GB (0 = no limit)]
const DL = [[8, 300, 10], [16, 300, 20], [32, 300, 40], [64, 1500, 0], [128, 3000, 0], [256, 6000, 0], [512, 12000, 0], [8192, 24000, 0]];
function exState() {
  const X = state.design.example;
  return (state.ex ||= { ...Object.fromEntries(X.inputs.map((i) => [i.id, i.value])), region: 0, od: false, split: "layer", cap: "prod" });
}
function sizing(x) {
  const X = state.design.example, price = X.prices[x.region], month = 730;
  const spark = (x.cores / 2) * x.hours;
  const background = (x.other + (x.od ? 0 : spark)) / 24;
  const load = background + x.peak, need = load / (X.target / 100);
  const sku = SKUS.find((s) => s >= need);
  const cost = (s) => {
    const c = { sku: s, payg: s * price.cu * month, reserved: (s * price.year) / 12, pro: (x.authors + (s < 64 ? x.readers : 0)) * X.pro,
      dev: X.dev.sku * price.cu * X.dev.hours, storage: x.tb * 1000 * price.gb, od: x.od ? spark * price.cu * (365 / 12) : 0 };
    c.total = c.reserved + c.pro + c.dev + c.storage + c.od;
    return c;
  };
  return { spark, background, load, need, sku, costs: sku ? [cost(sku), ...(sku < 64 ? [cost(64)] : [])] : [], dl: DL.find(([m]) => sku <= m) };
}
function sizingHtml() {
  const X = state.design.example, x = exState(), r = sizing(x), n = (v, d = 0) => v.toLocaleString("en-US", { maximumFractionDigits: d });
  if (!r.sku) return `<p class="dg-l">This load does not fit into one capacity. Split the solution into several capacities.</p>`;
  const usd = (v) => `$${n(Math.round(v))}`;
  const best = r.costs.reduce((a, b) => (b.total < a.total ? b : a));
  const row = (t, k) => `<tr><th scope="row">${t}</th>${r.costs.map((c) => `<td>${usd(c[k])}</td>`).join("")}</tr>`;
  return `<ol class="ex-calc">
      <li><b>Background work:</b> ${x.od ? "" : `${n(x.cores)} vCores are ${n(x.cores / 2, 1)} CU, times ${n(x.hours, 1)} hours is ${n(r.spark)} CU hours of Spark. `}${x.od ? "" : "Plus "}${n(x.other)} CU hours ${x.od ? "of other work" : "of the rest"}. Fabric spreads them over 24 hours: <b>${n(r.background, 1)} CU</b>.</li>
      <li><b>Reports and queries:</b> they are spread over minutes only, so the peak counts: <b>${n(x.peak)} CU</b>.</li>
      <li><b>Headroom:</b> ${n(r.load, 1)} CU should fill about ${X.target}% of the capacity, so you need <b>${n(r.need, 1)} CU</b>.</li></ol>
    <p class="ex-sku"><b>F${r.sku}</b><span>${n((r.load / r.sku) * 100)}% used at the peak<br>Direct Lake: up to ${n(r.dl[1])} million rows per table${r.dl[2] ? ` and ${r.dl[2]} GB per model` : ""}</span></p>
    <div class="ex-tab"><table><caption>Cost per month in US dollars, ${esc(X.prices[x.region].region)}</caption>
      <thead><tr><td></td>${r.costs.map((c) => `<th scope="col">F${c.sku}</th>`).join("")}</tr></thead><tbody>
      ${row("Production, reserved for 1 year", "reserved")}${row("Power BI Pro licenses", "pro")}${row(`Development and test, F${X.dev.sku}, ${X.dev.hours} hours`, "dev")}${row("Storage in OneLake", "storage")}${x.od ? row("Spark on demand", "od") : ""}
      </tbody><tfoot>${row("Total", "total")}</tfoot></table></div>
    <p>${r.costs.length > 1 ? `Below F64, every reader needs a Pro license. From F64 on, only authors need one. With your numbers, <b>F${best.sku} costs less</b>.` : "From F64 on, readers need no Pro license."} Pay-as-you-go for production would be ${usd(r.costs[0].payg)} instead of ${usd(r.costs[0].reserved)}.</p>`;
}
function envHtml() {
  const X = state.design.example, x = exState();
  const ws = { one: ["Everything in one"], layer: ["Bronze", "Silver", "Gold and reports"], domain: ["Sales", "Finance", "Shared data"] }[x.split];
  const env = (e, i) => `<section class="env"><h4><i>${i + 1}</i>${esc(e.name)}</h4><div class="ws">${ws.map((w) => `<span>${esc(w)}</span>`).join("")}</div>
    <p>${esc(e.who)}</p><p>${esc(e.data)}</p></section>`;
  const E = X.envs.map(env);
  const groups = { shared: [["One capacity for everything", E]], prod: [["Small capacity, paused at night", E.slice(0, 2)], ["Production capacity", E.slice(2)]], each: X.envs.map((e, i) => [`${e.name} capacity`, [E[i]]]) }[x.cap];
  const caps = groups.length, n = ws.length * 3;
  const note = { shared: "Cheapest, but a test can slow down the reports.", prod: "Reports are protected from tests. Development and test share a small capacity.", each: "Strongest isolation, recommended by Microsoft for CI/CD projects. It is also the most expensive option." }[x.cap];
  return `<div class="envs">${groups.map(([t, list]) => `<div class="cap" style="flex:${list.length}"><b class="cap-t">${esc(t)}</b><div class="cap-e">${list.join("")}</div></div>`).join("")}</div>
    <p><b>${n} workspaces, ${caps} ${caps === 1 ? "capacity" : "capacities"}.</b> ${note} Releases move from 1 to 3, never by hand.</p>`;
}
function examplePage(D, dq) {
  const X = D.example, x = exState();
  const pick = (k, list) => `<div class="dg-nav ex-pick" role="group">${list.map(([v, t]) => `<button data-ex="${k}" data-v="${v}" aria-pressed="${x[k] === v}">${t}</button>`).join("")}</div>`;
  return `<p class="lead">${esc(X.scenario)}</p>
    <section class="ex-box"><h3>1. From requirements to decisions</h3><ul class="ex-chain">${X.chain.map((c) => `<li><span>${esc(c.need)}</span><button class="dg-go" data-part="decisions" data-dec="${esc(c.d)}">${esc(c.choice)}</button></li>`).join("")}</ul></section>
    <section class="ex-box"><h3>2. Capacity size and cost</h3><p>Change the numbers. They are invented, so replace them with your own measurements.</p>
      <div class="ex-in">${X.inputs.map((i) => `<label>${esc(i.label)}<input type="number" inputmode="decimal" min="0" max="${i.max}" data-exin="${esc(i.id)}" value="${x[i.id]}">${i.hint ? `<small>${esc(i.hint)}</small>` : ""}</label>`).join("")}
        <label>Region<select data-exin="region">${X.prices.map((p, i) => `<option value="${i}" ${i === x.region ? "selected" : ""}>${esc(p.region)}</option>`).join("")}</select></label>
        <label class="ex-chk"><input type="checkbox" data-exin="od" ${x.od ? "checked" : ""}>Pay for Spark on demand, outside the capacity</label></div>
      <div id="ex-out" aria-live="polite">${sizingHtml()}</div>
      <p class="from">A first estimate, not a quote. List prices from January 1, 2027, without tax. Not included: network, gateway servers, Purview licenses, replication, and discounts. A pause saves money only if little work is left to settle: Fabric bills the spread-out rest at once when you pause. Measure with one real flow, then decide.</p></section>
    <section class="ex-box"><h3>3. Environments</h3>
      <p>How do you split the workspaces?</p>${pick("split", [["one", "One"], ["layer", "Per layer"], ["domain", "Per domain"]])}
      <p>Who gets a capacity?</p>${pick("cap", [["shared", "All share one"], ["prod", "Production apart"], ["each", "One each"]])}
      <div id="ex-env">${envHtml()}</div><p>Used by all environments:</p><div class="links">${linkBtns(X.shared)}</div></section>
    <section class="ex-box"><h3>Sources</h3><ul class="ex-src">${X.sources.map((s) => `<li>${learnLink(s.learn, s.name)}</li>`).join("")}</ul></section>`;
}
document.addEventListener("input", (e) => {
  const k = e.target.dataset?.exin;
  if (!k) return;
  const x = exState();
  x[k] = k === "od" ? e.target.checked : k === "region" ? Number(e.target.value) : Math.min(Number(e.target.max), Math.max(0, Number(e.target.value) || 0));
  $("#ex-out").innerHTML = sizingHtml();
});
const optionHtml = (d, o, chips) => {
  const used = d.tag && o.items.some((id) => inScope(id));
  return `<section><h4>${esc(o.name)}${used ? "<em>In this architecture</em>" : ""}</h4>
    <p>${esc(o.when)}</p><p class="plus">${esc(o.plus)}</p><p class="minus">${esc(o.minus)}</p><div class="links">${chips(o.items)}</div></section>`;
};
// Who, steps, and control behind a governance requirement
function govHtml(name) {
  const g = state.govDeep[name];
  return g ? `<details class="dp"><summary>Set it up and check it</summary><p><b>Responsible:</b> ${esc(g.who)}</p><ol>${g.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>
    <p><b>Check (${esc(g.often.toLowerCase())}):</b> ${esc(g.check)}</p><p><b>What often goes wrong:</b> ${esc(g.fail)}</p></details>` : "";
}
// Rules, comparison, pitfalls, and tests behind a decision
function deepHtml(d) {
  const x = state.deep[d.id];
  if (!x) return `<p class="q-src">${learnLink(d.learn)}</p>`;
  const part = (t, html) => `<details class="dp"><summary>${t}</summary>${html}</details>`;
  const c = x.table.columns;
  return `<div class="dp-r"><h4>How to decide</h4><p>Read from top to bottom. The first match is your starting point.</p>
      <ol>${x.rules.map((r) => `<li><span>${esc(r.if)}</span><b>→ ${esc(r.then)}</b><small>${esc(r.why)}</small></li>`).join("")}</ol></div>
    ${part("Compare in detail", `<div class="dp-t"><table><thead><tr><td></td>${c.map((h) => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead>
      <tbody>${x.table.rows.map((r) => `<tr><th scope="row">${esc(r.name)}</th>${r.v.map((v, i) => `<td data-l="${esc(c[i])}">${esc(v)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`)}
    ${part(`What goes wrong (${x.traps.length})`, `<ul class="dp-w">${x.traps.map((t) => `<li><p>${esc(t.text)}</p><p><b>Do this:</b> ${esc(t.do)}</p></li>`).join("")}</ul>`)}
    ${part("Combine and change later", `<p>${esc(x.common)}</p><p>${esc(x.change)}</p>`)}
    ${part("Test before you commit", `<ol>${x.tests.map((t) => `<li>${esc(t)}</li>`).join("")}</ol>`)}
    ${part(`Sources (${x.learn.length + 1})`, `<ul>${[{ name: "Microsoft Learn, overview", learn: d.learn }, ...x.learn].map((s) => `<li>${learnLink(s.learn, s.name)}</li>`).join("")}</ul>`)}`;
}
// Trade-offs of one component, shown in its details
function tradeoffsFor(id) {
  const hits = state.design.decisions.flatMap((d) => d.options.filter((o) => o.items.includes(id) && o.items[0] === id).map((o) => ({ d, o })));
  return hits.length ? `<h4>Trade-offs</h4>${hits.map(({ d, o }) => `<div class="dg-t"><b>${esc(d.q)}</b><p class="plus">${esc(o.plus)}</p><p class="minus">${esc(o.minus)}</p>
    <button class="dg-go" data-part="decisions" data-dec="${esc(d.id)}">Compare ${d.options.length} options</button></div>`).join("")}` : "";
}
function openPart(part, dec) {
  closeDrawer();
  state.part = part;
  setTab("design");
  const el = dec && document.getElementById(`dg-${dec}`);
  if (el) { el.open = true; el.scrollIntoView({ block: "start" }); } else scrollTo(0, 0);
}
// A table to paste into your own requirements document, with an empty column to fill in
function designMarkdown() {
  const D = state.design, c = (x) => String(x).replace(/\|/g, "\\|");
  const table = (head, rows) => [head, head.map(() => "---"), ...rows].map((r) => `| ${r.map(c).join(" | ")} |`).join("\n");
  return {
    decisions: () => table(["Decision", "Options", "What decides it", "How to decide", "Test first", "Our choice", "Reason"], D.decisions.map((d) => { const x = state.deep[d.id]; return [d.q, d.options.map((o) => o.name).join(", "), d.decides, x.rules.map((r) => `${r.if}: ${r.then}.`).join(" "), x.tests.join(" "), "", ""]; })),
    quality: () => table(["Requirement", "Question", "Example target", "Our target", "How to meet it"], D.quality.map((r) => [r.name, r.ask, r.example, "", r.how])),
    governance: () => table(["Requirement", "Rule", "How to meet it", "Steps", "Evidence", "Check", "Limit", "Owner"], D.governance.map((r) => { const g = state.govDeep[r.name]; return [r.name, r.rule, r.how, g.steps.join(" "), r.proof, `${g.often}: ${g.check}`, r.limit, ""]; })),
  }[state.part]();
}
function notesPage() {
  const a = state.arch;
  return `<h2>Article vs. today</h2><p class="lead">Where the ${esc(a.name)} article is outdated, contradicts itself, is easy to misread, or could not be confirmed in the current documentation.</p>
    <div class="upd-grid">${a.updates.map((x) => `<div>${updateHtml(x)}<div class="links">${linkBtns(x.items)}</div></div>`).join("")}</div>
    <p class="from">Notes of this community project, checked on December 31, 2026, and January 1, 2027. Not a statement by Microsoft.</p>`;
}

/* ---------- Wires ---------- */
function drawWires() {
  const canvas = $("#canvas"), g = $("#wire-g");
  if (!canvas || !g) return;
  if (PHONE.matches) { g.innerHTML = ""; return; }
  const scale = currentScale();
  const cr = canvas.getBoundingClientRect();
  const R = (el) => {
    const r = el.getBoundingClientRect();
    return { x: (r.left - cr.left) / scale, y: (r.top - cr.top) / scale, w: r.width / scale, h: r.height / scale };
  };
  const out = [];
  const line = (x1, y1, x2, y2, both = false) =>
    out.push(`<path class="flow" d="M${x1},${y1} L${x2},${y2}" marker-end="url(#arr)" ${both ? 'marker-start="url(#arr)"' : ""}/>`);

  // Panel-level flow arrows
  const src = R($(".p-sources")), ext = R($(".p-ext")), plat = R($("#p-plat")),
    cons = R($(".p-cons")), cloud = R($(".p-cloud"));
  const ySrc = Math.min(src.y + src.h / 2, plat.y + plat.h - 40);
  if (src.w) line(src.x + src.w + 2, ySrc, plat.x - 4, ySrc);
  const yExt = Math.max(Math.min(ext.y + ext.h / 2, plat.y + plat.h - 30), plat.y + 30);
  if (ext.w && ext.y < plat.y + plat.h) line(ext.x + ext.w + 2, yExt, plat.x - 4, yExt);
  const yC = Math.min(cons.y + cons.h / 2, plat.y + plat.h - 40);
  if (cons.w) line(plat.x + plat.w + 2, yC, cons.x - 4, yC);
  if (cloud.w) line(plat.x + plat.w * 0.5, plat.y + plat.h + 3, plat.x + plat.w * 0.5, cloud.y - 4, true);
  // Phase arrows from left to right
  const ph = ["ingest", "store", "model", "serve"].map((k) => canvas.querySelector(`.sec.${k}`)).map((e) => e && R(e));
  if (ph.every(Boolean)) {
    const y = ph[0].y + 16;
    ph.slice(1).forEach((p, i) => line(ph[i].x + ph[i].w + 2, y, p.x - 3, y));
  }

  // Use case path
  const u = selected();
  if (u?.stages) {
    const el = (id) => canvas.querySelector(`.tile[data-id="${CSS.escape(id)}"]`);
    const link = (a, b, at, both) => {
      const A = R(a), B = R(b);
      const ac = { x: A.x + A.w / 2, y: A.y + A.h / 2 }, bc = { x: B.x + B.w / 2, y: B.y + B.h / 2 };
      const dx = bc.x - ac.x, dy = bc.y - ac.y;
      let p1, p2, c1, c2;
      if (Math.abs(dx) > Math.abs(dy) * 0.5 && Math.abs(dx) > 40) {
        const s = Math.sign(dx);
        p1 = { x: s > 0 ? A.x + A.w : A.x, y: ac.y }; p2 = { x: s > 0 ? B.x : B.x + B.w, y: bc.y };
        const k = Math.max(30, Math.abs(p2.x - p1.x) / 2) * s;
        c1 = { x: p1.x + k, y: p1.y }; c2 = { x: p2.x - k, y: p2.y };
      } else {
        const s = Math.sign(dy) || 1;
        p1 = { x: ac.x, y: s > 0 ? A.y + A.h : A.y }; p2 = { x: bc.x, y: s > 0 ? B.y : B.y + B.h };
        const k = Math.max(20, Math.abs(p2.y - p1.y) / 2) * s;
        c1 = { x: p1.x, y: p1.y + k }; c2 = { x: p2.x, y: p2.y - k };
      }
      const d = `M${p1.x},${p1.y} C${c1.x},${c1.y} ${c2.x},${c2.y} ${p2.x},${p2.y}`;
      out.push(`<path class="hot" d="${d}" marker-end="url(#arrh)" ${both ? 'marker-start="url(#arrh)"' : ""}/>`);
      packets.push({ d, at });
      if (both) packets.push({ d, at: at + 1, back: true });
    };
    const packets = [];
    // Arrows are listed one by one in the YAML ("a > b", or "a <> b" for read and write back),
    // so the map never shows a connection that the article does not describe.
    const stageOf = (id) => u.stages.findIndex((st) => st.includes(id));
    u.links.forEach((l) => {
      const [a, dir, b] = l.split(" ");
      const ea = el(a), eb = el(b);
      if (ea && eb) link(ea, eb, Math.max(0, stageOf(b) - 1), dir === "<>");
    });
    // Mirroring and shortcuts land data in OneLake: a dashed line into the store phase
    const storeSec = canvas.querySelector(".sec.store");
    if (storeSec) {
      const S = R(storeSec);
      u.stages.forEach((st, i) => st.filter((id) => ONELAKE.includes(id)).forEach((id) => {
        const t = el(id);
        if (!t || storeSec.contains(t)) return;
        const T = R(t);
        const x1 = T.x + T.w, x2 = S.x + 4;
        if (x2 <= x1) return;
        const y = T.y + T.h / 2;
        const d = `M${x1},${y} L${x2},${y}`;
        out.push(`<path class="hot ol" d="${d}" marker-end="url(#arrh)"/>`);
        packets.push({ d, at: i, ol: true });
      }));
    }
    // Moving dots: each step starts when the previous one arrives, then the cycle repeats
    if (!reducedMotion() && packets.length) {
      const step = 0.75, travel = 0.8;
      const first = Math.min(...packets.map((p) => p.at));
      const cycle = (Math.max(...packets.map((p) => p.at)) - first) * step + travel + 1.2;
      const f = (travel / cycle).toFixed(4), f2 = (travel / cycle + 0.001).toFixed(4);
      packets.forEach((p) => {
        const begin = ((p.at - first) * step).toFixed(2);
        out.push(`<circle class="pkt ${p.ol ? "ol" : ""}" r="${p.ol ? 4 : 3.4}" opacity="0">
          <animateMotion path="${p.d}" dur="${cycle}s" begin="${begin}s" repeatCount="indefinite" keyPoints="${p.back ? "1;0;0" : "0;1;1"}" keyTimes="0;${f};1" calcMode="linear"/>
          <animate attributeName="opacity" values="1;1;0;0" keyTimes="0;${f};${f2};1" dur="${cycle}s" begin="${begin}s" repeatCount="indefinite"/>
        </circle>`);
      });
    }
  }
  g.innerHTML = out.join("");
}

/* ---------- Zoom and fit ---------- */
function currentScale() {
  if (PHONE.matches) return 1;
  const avail = $("#stage").clientWidth - 40;
  const fitScale = Math.min(1, avail / canvasW());
  return Math.max(0.3, Math.min(1.6, fitScale * Math.pow(1.2, state.zoom)));
}
function fit() {
  if (state.tab !== "map") return;
  const canvas = $("#canvas"), sizer = $("#sizer");
  const s = currentScale();
  if (PHONE.matches) {
    canvas.style.width = canvas.style.transform = sizer.style.width = sizer.style.height = "";
    drawWires();
    return;
  }
  canvas.style.width = `${canvasW()}px`;
  canvas.style.transform = `scale(${s})`;
  sizer.style.width = `${canvasW() * s}px`;
  sizer.style.height = `${canvas.offsetHeight * s}px`;
  drawWires();
}

/* ---------- Drawer ---------- */
function openDrawer(html, color) {
  const d = $("#drawer");
  $("#drawer-body").innerHTML = html;
  d.style.setProperty("--wc", color || "var(--muted)");
  d.classList.add("open");
  d.scrollTop = 0;
  setDocked(true);
  d.setAttribute("aria-hidden", "false");
  $("#close").focus({ preventScroll: true });
}
function closeDrawer() {
  stopPlay();
  state.tour = null;
  markTour([]);
  $("#drawer").classList.remove("open");
  $("#drawer").setAttribute("aria-hidden", "true");
  setDocked(false);
}
// On wide screens the drawer sits beside the map instead of covering it.
function setDocked(on) {
  if (document.body.classList.contains("drawer-open") === on) return;
  document.body.classList.toggle("drawer-open", on);
  fit();
}
const usedIn = (id) => state.arch.agents.concat(state.arch.use_cases).filter((u) => pathIds(u).has(id));
const linkBtns = (ids) => ids.map((id) => `<button data-open="${esc(id)}">${esc(get(id)?.item.name || id)}</button>`).join("");

function showItem(id) {
  const e = get(id);
  if (!e) return;
  state.openId = id;
  const back = state.back ? '<button class="back" data-glossary>← Glossary</button>'
    : state.tour !== null ? `<button class="back" data-tour="${state.tour}">← Back to the walkthrough</button>` : "";
  const it = e.item;
  const ucs = usedIn(id);
  const ucHtml = ucs.length ? `<h4>Paths in ${esc(state.arch.name)}</h4><div class="links">${ucs.map((u) => `<button data-uc="${esc(u.id)}">${esc(u.name)}</button>`).join("")}</div>` : "";
  const learn = it.learn ? `<h4>Learn more</h4><p><a href="${esc(it.learn)}" target="_blank" rel="noopener">Microsoft Learn ↗</a></p>` : "";
  const pv = it.preview ? ` <span class="pv">Preview</span>` : "";
  if (e.kind === "source") {
    openDrawer(`<span class="kicker">Source · ${esc(e.group)}</span><h3>${esc(it.name)}</h3><p>${esc(it.summary)}</p>
      <h4>Data out</h4><dl><dt>System</dt><dd>${esc(it.sub)}</dd><dt>Mode</dt><dd>${esc((it.mode || []).join(", "))}</dd>
      ${it.volume ? `<dt>Volume</dt><dd>${esc(it.volume)}</dd>` : ""}${it.interval ? `<dt>Interval</dt><dd>${esc(it.interval)}</dd>` : ""}</dl>
      <h4>Lands in Fabric via</h4><div class="links">${linkBtns(it.ingest || [])}</div>
      ${it.via ? `<h4>Helped by</h4><div class="links">${linkBtns(it.via)}</div>` : ""}${ucHtml}`, "var(--p-sources)");
    return;
  }
  const note = state.arch.notes?.[id];
  const wl = it.wl ? state.plat.workloads[it.wl]?.name : "";
  const x = state.explain.items?.[id] || {};
  const flow = x.in || x.out ? `<div class="io">${x.in ? `<span class="io-box">${esc(x.in)}</span><span class="io-arrow">→</span>` : ""}<span class="io-box me">${esc(it.name)}</span>${x.out ? `<span class="io-arrow">→</span><span class="io-box">${esc(x.out)}</span>` : ""}</div>` : "";
  const deep = detailHtml(id, it, wl);
  const teams = teamsUsing(id);
  const teamHtml = teams.length ? `<h4>Used by</h4><div class="links">${teams.map((t) => `<button data-team="${esc(t.id)}">${esc(t.name)}</button>`).join("")}</div>` : "";
  const code = x.code ? `<h4>Code</h4><div class="code"><span class="lang">${esc(x.code.lang)}</span><pre><code>${esc(x.code.text.trimEnd())}</code></pre><button class="copy" data-copy>Copy</button></div>` : "";
  // One topic per tab. The first tab answers: what is it, what does it do here, and when do I use it?
  const tabs = [
    ["over", "Overview", `${scopeNote(id)}${note ? `<div class="here"><b>In ${esc(state.arch.name)}</b><p>${esc(note)}</p></div>` : ""}${updatesFor(id).map(updateHtml).join("")}${flow}${x.example ? `<h4>Example</h4><p>${esc(x.example)}</p>` : ""}${deep.use}${tradeoffsFor(id)}${ucHtml}${learn}`],
    ["how", "How it works", `${deep.how}${demosFor(id)}${id === "lakehouse" ? '<div class="links"><button data-medal="0">See Bronze, Silver, and Gold with an example</button></div>' : ""}${code}`],
    ["waf", "Well-Architected", qualityHtml(id)],
    ["facts", "Facts & tips", `${deep.facts}${deep.tips}${it.summary && x.plain && deep.facts ? `<h4>More details</h4><p>${esc(it.summary)}</p>` : ""}${teamHtml}`],
  ].filter(([, , h]) => h.trim());
  const at = tabs.some(([k]) => k === state.dtab) ? state.dtab : "over";
  openDrawer(`${back}<span class="kicker">${esc(wl || e.group)}</span><h3>${esc(it.name)}${pv}</h3>
    <p class="plain">${esc(x.plain || it.summary || "")}</p>
    ${tabs.length > 1 ? `<div class="tabs" role="tablist">${tabs.map(([k, t]) => `<button role="tab" data-tab="${k}" aria-selected="${k === at}">${t}</button>`).join("")}</div>` : ""}
    ${tabs.map(([k, , h]) => `<div class="tabp" data-p="${k}" ${k === at ? "" : "hidden"}>${h}</div>`).join("")}`, it.wl ? wlColor(it.wl) : "var(--p-teams)");
}
// Selected pillars, always in framework order
const pillars = () => (state.waf.pillars || []).filter((p) => state.qs.includes(p.id));
const learnLink = (url, label = "Microsoft Learn") => url ? `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(label)} ↗</a>` : "";
// How a component supports each Well-Architected pillar
function qualityHtml(id) {
  return (state.waf.pillars || []).filter((p) => p.items?.[id]).map((p) => {
    const x = p.items[id];
    return `<div class="q-item" style="--qc:${p.color}"><b>${esc(p.name)}</b><p>${esc(x.how)}</p>
      ${x.config?.length ? `<p class="q-do">What to do</p><ul>${x.config.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>` : ""}${x.learn ? `<p class="q-src">${learnLink(x.learn)}</p>` : ""}</div>`;
  }).join("");
}
const updateHtml = (x) => `<section class="upd-box"><span class="upd-st">${esc(x.status)}</span><b>${esc(x.title)}</b>
  <dl><dt>Article</dt><dd>${esc(x.article)}</dd><dt>Today</dt><dd>${esc(x.today)}</dd></dl><p class="q-src">${learnLink(x.learn)}</p></section>`;
function showChooser() {
  state.back = false;
  state.openId = null;
  endTour();
  const c = state.chooser;
  const label = (id) => state.manifest.find((m) => m.id === id);
  openDrawer(`<span class="kicker">Reference architectures</span><h3>Which one fits?</h3><p class="plain">${esc(c.intro)}</p>
    ${c.options.map((o) => `<section class="ch-card" data-tone="${esc(label(o.ref).tone)}"><h4>${esc(o.when)}</h4>
      <button class="ch-go" data-ref="${esc(o.ref)}">${esc(label(o.ref).label)} →</button>
      <ul>${o.choose.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
      ${o.avoid ? `<p class="fit-h">Look elsewhere when</p><ul>${o.avoid.map((x) => `<li>${esc(x.text)} <button class="alt" data-ref="${esc(x.ref)}">${esc(label(x.ref).label)}</button></li>`).join("")}</ul>` : ""}</section>`).join("")}
    <p class="hint-line">The architectures can be combined. They share the same Fabric platform.</p>`, "var(--accent)");
}
function scopeNote(id) {
  const scope = archScope();
  const it = get(id)?.item || {};
  if (!scope || scope.has(id) || it.always) return "";
  if (it.practice) return `<p class="oos-note">Not named in the ${esc(state.arch.name)} article, but this project recommends it for every Fabric platform.</p>`;
  return `<p class="oos-note">Not part of the ${esc(state.arch.name)} reference architecture. Shown for context.</p>`;
}
// Deeper sections from details.yaml: fact sheet, how it works, when to use, tips and pitfalls.
function detailHtml(id, it, wl) {
  const lim = state.limits[id];
  const limHtml = lim ? `<section class="dx"><h4>Numbers to plan with</h4><ul>${lim.list.map((t) => `<li>${esc(t)}</li>`).join("")}</ul><p class="from"><a href="${esc(lim.learn)}" target="_blank" rel="noopener">Source: Microsoft Learn</a>, checked on January 1, 2027</p></section><section class="dx"><h4>A typical mistake</h4><p>${esc(lim.mistake)}</p><p><b>Do this:</b> ${esc(lim.fix)}</p></section>` : "";
  const d = state.details?.[id];
  if (!d) return { how: "", use: "", facts: limHtml, tips: "" };
  const facts = Object.entries(d.facts || {});
  const rows = [];
  if (wl) rows.push(["Workload", wl]);
  if (it.preview && !d.facts?.Status) rows.push(["Status", "Preview"]);
  rows.push(...facts.map(([k, v]) => [k.replace(/_/g, " "), v]));
  const factHtml = rows.length ? `<section class="dx facts"><h4>Fact sheet</h4><dl>${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl></section>` : "";
  const how = d.how || [];
  const howHtml = how.length ? `<section class="dx"><h4>How it works</h4><div class="stepper" data-at="0" data-scene="${esc(id)}">
    <div class="sc-wrap">${sceneFor(id, 0)}</div>
    <ol class="steps">${how.map((_, i) => `<li><button data-step="${i}" aria-label="Step ${i + 1}" aria-current="${i === 0}">${i + 1}</button></li>`).join("")}</ol>
    <div class="step-body">${how.map((h, i) => `<p data-sp="${i}" ${i ? "hidden" : ""}>${esc(h)}</p>`).join("")}</div>
    <div class="step-nav"><button data-step="prev" disabled>← Back</button><button data-play>▶ Play</button><span class="step-n">1 / ${how.length}</span><button data-step="next">Next →</button></div>
  </div></section>` : "";
  const alt = (a) => (a && get(a) ? ` <button class="alt" data-open="${esc(a)}">Use ${esc(get(a).item.name)}</button>` : "");
  const useHtml = d.use || d.avoid ? `<section class="dx"><h4>When to use it</h4><div class="fit">
    ${d.use ? `<div class="fit-col yes"><span class="fit-h">Good fit</span><ul>${d.use.map((u) => `<li>${esc(u)}</li>`).join("")}</ul></div>` : ""}
    ${d.avoid ? `<div class="fit-col no"><span class="fit-h">Look elsewhere when</span><ul>${d.avoid.map((a) => `<li>${esc(a.text || a)}${alt(a.alt)}</li>`).join("")}</ul></div>` : ""}
  </div></section>` : "";
  const tipHtml = d.tips || d.traps ? `<section class="dx"><h4>Tips & pitfalls</h4><ul class="tips">
    ${(d.tips || []).map((t) => `<li class="tip"><span class="tag">Tip</span>${esc(t)}</li>`).join("")}
    ${(d.traps || []).map((t) => `<li class="trap"><span class="tag">Watch out</span>${esc(t)}</li>`).join("")}
  </ul></section>` : "";
  return { how: howHtml, use: useHtml, facts: factHtml, tips: tipHtml + limHtml };
}
function goStep(st, to) {
  const n = st.querySelectorAll("[data-sp]").length;
  const at = Math.max(0, Math.min(n - 1, to));
  st.dataset.at = at;
  st.querySelector(".sc-wrap").innerHTML = sceneFor(st.dataset.scene, at);
  st.querySelectorAll(".steps [data-step]").forEach((b, i) => { b.setAttribute("aria-current", i === at); b.classList.toggle("done", i < at); });
  st.querySelectorAll("[data-sp]").forEach((p, i) => (p.hidden = i !== at));
  st.querySelector('[data-step="prev"]').disabled = at === 0;
  st.querySelector('[data-step="next"]').disabled = at === n - 1;
  st.querySelector(".step-n").textContent = `${at + 1} / ${n}`;
}
// Runs through the steps by itself. Any other click in the stepper, or closing the panel, stops it.
let playing = null;
function stopPlay() {
  if (!playing) return;
  clearInterval(playing.timer);
  playing.btn.textContent = "▶ Play";
  playing = null;
}
function playSteps(st, btn) {
  const n = st.querySelectorAll("[data-sp]").length;
  if (Number(st.dataset.at) === n - 1) goStep(st, 0);
  btn.textContent = "❚❚ Pause";
  playing = { btn, timer: setInterval(() => {
    if (!st.isConnected) return stopPlay();
    goStep(st, Number(st.dataset.at) + 1);
    if (Number(st.dataset.at) === n - 1) stopPlay();
  }, 3200) };
}
const teamsUsing = (id) => state.plat.teams.flatMap((g) => g.items).filter((t) => (t.uses || []).includes(id));
/* ---------- Medallion demo ---------- */
function showMedallion(i = 0) {
  const d = state.explain.medallion_demo;
  const st = d.stages[i];
  const bad = new Set(st.bad || []);
  openDrawer(`${state.back ? '<button class="back" data-glossary>← Glossary</button>' : ""}<span class="kicker">OneLake · concept</span><h3>Medallion architecture</h3>
    <p class="plain">Data gets better in three steps. Click a layer to see the same orders at each stage.</p>
    <div class="tabs medal-tabs" role="tablist">${d.stages.map((s, j) => `<button role="tab" class="m-${s.name.toLowerCase()}" data-medal="${j}" aria-selected="${j === i}">${esc(s.name)}</button>`).join('<span class="io-arrow">→</span>')}</div>
    <p>${esc(st.note)}</p>
    <div class="tbl-wrap"><table class="demo"><thead><tr>${st.columns.map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead>
    <tbody>${st.rows.map((row, r) => `<tr class="${bad.has(r) ? "bad" : ""}">${row.map((c) => `<td>${c === "" ? '<em class="null">empty</em>' : esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
    ${bad.size ? '<p class="hint-line"><span class="bad-key"></span> Rows that the next step removes.</p>' : ""}
    <h4>Which Fabric parts do this</h4><div class="links">${linkBtns(["lakehouse", "notebook", "mlv", "dataflow"].filter(get))}</div>`, "#0f8f7e");
}

/* ---------- Glossary ---------- */
function glossaryEntries() {
  const out = (state.explain.terms || []).map((t) => ({ name: t.term, text: t.def, see: t.see, kind: "Concept" }));
  state.index.forEach((e, id) => {
    if (!["plat", "ext", "cons", "cloud"].includes(e.kind)) return;
    const x = state.explain.items?.[id];
    out.push({ name: e.item.name, text: x?.plain || e.item.summary || "", id, kind: e.kind === "plat" ? "Fabric" : e.kind === "ext" ? "External" : e.kind === "cons" ? "Consumer" : "Azure", color: e.item.wl ? wlColor(e.item.wl) : "" });
  });
  return out.sort((a, b) => a.name.localeCompare(b.name));
}
function glossaryList(q = "") {
  const k = q.trim().toLowerCase();
  const rows = glossaryEntries().filter((g) => !k || g.name.toLowerCase().includes(k) || g.text.toLowerCase().includes(k));
  if (!rows.length) return `<p class="hint-line">No match for "${esc(q)}".</p>`;
  let letter = "";
  return rows.map((g) => {
    const L = g.name[0].toUpperCase();
    const head = L !== letter ? `<div class="gl-letter">${esc((letter = L))}</div>` : "";
    const attr = g.id ? `data-open="${esc(g.id)}" data-back="1"` : g.see === "medallion" ? `data-medal="0" data-back="1"` : "";
    const tag = `<span class="gl-tag" ${g.color ? `style="--wc:${g.color}"` : ""}>${esc(g.kind)}</span>`;
    return `${head}<div class="gl-item">${attr ? `<button class="gl-name" ${attr}>${esc(g.name)} ›</button>` : `<span class="gl-name">${esc(g.name)}</span>`}${tag}<p>${esc(g.text)}</p></div>`;
  }).join("");
}
function showGlossary(q = state.glossaryQ || "") {
  state.back = false;
  openDrawer(`<span class="kicker">Reference</span><h3>Glossary</h3>
    <p class="plain">Every component on the map plus the concepts behind it, in plain words.</p>
    <input id="gl-q" class="gl-q" type="search" placeholder="Search, for example shortcut or CDC" value="${esc(q)}" autocomplete="off" aria-label="Search the glossary">
    <div id="gl-list">${glossaryList(q)}</div>`, "var(--accent)");
  const input = $("#gl-q");
  input.addEventListener("input", () => { state.glossaryQ = input.value; $("#gl-list").innerHTML = glossaryList(input.value); });
}
function flash(id) {
  const t = $(`#canvas .tile[data-id="${CSS.escape(id)}"]`);
  if (!t) return;
  t.classList.remove("flash"); void t.offsetWidth; t.classList.add("flash");
}
/* ---------- Events ---------- */
function select(id) {
  if (state.tour !== null) closeDrawer();
  if (state.tab !== "map") setTab("map");
  state.sel = id || null;
  applyFocus();
  fit();
  writeParams();
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("button, .tile");
  if (!b) return;
  if (b.dataset.ref) {
    if (b.dataset.ref === state.ref) { closeDrawer(); return; }
    state.ref = b.dataset.ref;
    state.sel = undefined; // open the main path
    loadRef().then(() => $(`.ref-tab[data-ref="${CSS.escape(state.ref)}"]`)?.focus()).catch(showError);
    return;
  }
  if (b.dataset.view) { state.view = b.dataset.view; render(); return; }
  if (b.dataset.tabto) { closeDrawer(); setTab(b.dataset.tabto); return; }
  if (b.dataset.ex) {
    exState()[b.dataset.ex] = b.dataset.v;
    b.parentElement.querySelectorAll("button").forEach((o) => o.setAttribute("aria-pressed", o === b));
    $("#ex-env").innerHTML = envHtml();
    return;
  }
  if (b.dataset.part) { openPart(b.dataset.part, b.dataset.dec); return; }
  if ("copymd" in b.dataset) {
    navigator.clipboard.writeText(designMarkdown()).then(() => { b.textContent = "Copied"; }, () => { b.textContent = "Copy is blocked in this browser"; });
    return;
  }
  if (b.dataset.jump) { document.getElementById(b.dataset.jump)?.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "start" }); return; }
  if (b.dataset.qmap) { closeDrawer(); state.qs = [b.dataset.qmap]; select(null); scrollTo(0, 0); return; }
  if ("chooser" in b.dataset) { showChooser(); return; }
  if ("demos" in b.dataset) { showDemos(); return; }
  if (b.dataset.demoOpen) { showDemo(b.dataset.demoOpen); return; }
  if (b.dataset.act) { runDemo(b, b.dataset.val); return; }
  if (b.dataset.tour !== undefined) { showTour(Number(b.dataset.tour)); return; }
  if ("play" in b.dataset) { const run = !playing; stopPlay(); if (run) playSteps(b.closest(".stepper"), b); return; }
  if (b.dataset.zoom !== undefined) {
    const z = Number(b.dataset.zoom);
    state.zoom = z === 0 ? 0 : state.zoom + z;
    fit();
    return;
  }
  if (b.id === "theme") {
    const root = document.documentElement;
    const dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    root.dataset.theme = dark ? "light" : "dark";
    writeParams();
    return;
  }
  if (b.id === "close") { closeDrawer(); return; }
  if (b.id === "glossary" || "glossary" in b.dataset) { showGlossary(); return; }
  if (b.dataset.tab !== undefined) {
    const d = b.closest(".drawer");
    state.dtab = b.dataset.tab;
    d.querySelectorAll("[data-tab]").forEach((t) => t.setAttribute("aria-selected", t === b));
    d.querySelectorAll(".tabp").forEach((p) => (p.hidden = p.dataset.p !== b.dataset.tab));
    return;
  }
  if (b.dataset.step !== undefined) {
    stopPlay();
    const st = b.closest(".stepper");
    const at = Number(st.dataset.at);
    goStep(st, b.dataset.step === "prev" ? at - 1 : b.dataset.step === "next" ? at + 1 : Number(b.dataset.step));
    return;
  }
  if ("copy" in b.dataset) {
    navigator.clipboard?.writeText(b.parentElement.querySelector("code").innerText).then(() => { b.textContent = "Copied"; setTimeout(() => (b.textContent = "Copy"), 1200); }).catch(() => {});
    return;
  }
  if (b.dataset.medal !== undefined) {
    if (b.dataset.back) state.back = true;
    else if (!b.closest(".drawer")) state.back = false;
    showMedallion(Number(b.dataset.medal));
    return;
  }
  if (b.dataset.team) {
    // Teams have no details panel: the map and the path bar show what they work with
    const id = b.dataset.team, inDrawer = !!b.closest(".drawer");
    select(id === state.sel && !inDrawer && state.tab === "map" ? null : id);
    if (inDrawer) closeDrawer();
    return;
  }
  if ("uc" in b.dataset) {
    const id = b.dataset.uc;
    const inDrawer = !!b.closest(".drawer");
    select(id === state.sel && !inDrawer && state.tab === "map" ? null : id);
    // Use cases and agents have no details panel: the map and the path bar show the path
    if (!id || inDrawer) closeDrawer();
    return;
  }
  if (b.dataset.open) {
    state.back = !!b.dataset.back || (state.back && !!b.closest(".drawer"));
    if (b.dataset.dtab) state.dtab = b.dataset.dtab;
    showItem(b.dataset.open);
    flash(b.dataset.open);
    return;
  }
  if (b.dataset.id) {
    state.back = false;
    const id = b.dataset.id;
    showItem(id);
  }
});
// Role and pillar lists above the map
document.addEventListener("change", (e) => {
  const what = e.target.dataset?.pick;
  if (!what) return;
  if (what === "team") select(e.target.value || mainPath());
  else { state.qs = e.target.value ? [e.target.value] : []; applyFocus(); writeParams(); }
  $(`[data-pick="${what}"]`)?.focus({ preventScroll: true });
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeDrawer(); });
window.addEventListener("resize", () => requestAnimationFrame(fit));
/* ---------- Reference architectures ---------- */
function renderRefs() {
  const box = $("#refs");
  box.innerHTML = state.manifest.map((m) =>
    `<button class="ref-tab" data-ref="${esc(m.id)}" data-tone="${esc(m.tone)}" aria-pressed="${m.id === state.ref}"><i></i>${esc(m.label)}</button>`).join("");
  // On a narrow screen, bring the selected architecture into view
  const on = box.querySelector('[aria-pressed="true"]');
  if (on) box.scrollLeft = on.offsetLeft - box.offsetLeft - 12;
}

async function loadRef() {
  state.arch = await loadYaml(`architectures/${state.ref}.yaml`);
  document.documentElement.dataset.tone = state.manifest.find((m) => m.id === state.ref)?.tone || "";
  renderRefs();
  buildIndex();
  if (state.sel === "none") state.sel = null;
  else if (!state.sel || !["uc", "team"].includes(get(state.sel)?.kind)) state.sel = mainPath();
  closeDrawer();
  render();
}

// The browser can keep an old page for some minutes after a release, while the data is always new.
// The deployment writes the build id into index.html and version.json. If they differ, load the new page once.
async function refreshIfOutdated() {
  const mine = document.querySelector('meta[name="build"]')?.content;
  if (!mine || mine === "dev") return false;
  try {
    const live = (await (await fetch("version.json", { cache: "no-store" })).json()).build;
    if (!live || live === mine || sessionStorage.getItem("refreshed") === live) return false;
    sessionStorage.setItem("refreshed", live);
    await fetch(location.href, { cache: "reload" });
    location.reload();
    return true;
  } catch { return false; }
}
async function init() {
  if (await refreshIfOutdated()) return;
  try {
    const [manifest, plat, explain, details, waf, design, deep, govDeep, limits, chooser, visuals] = await Promise.all([
      fetch("architectures/manifest.json", { cache: "no-store" }).then((r) => r.json()),
      loadYaml("platform.yaml"),
      loadYaml("explain.yaml"),
      loadYaml("details.yaml"),
      loadYaml("waf.yaml"),
      loadYaml("design.yaml"),
      loadYaml("deep.yaml"),
      loadYaml("governance.yaml"),
      loadYaml("limits.yaml"),
      loadYaml("chooser.yaml"),
      loadYaml("visuals.yaml"),
    ]);
    state.manifest = manifest;
    state.plat = plat;
    state.explain = explain || {};
    state.details = details || {};
    state.waf = waf || {};
    state.design = design || {};
    state.deep = deep || {};
    state.govDeep = govDeep || {};
    state.limits = limits || {};
    state.chooser = chooser;
    state.visuals = visuals;
    readParams();
    const pids = (state.waf.pillars || []).map((p) => p.id);
    state.qs = state.qs.filter((id) => pids.includes(id));
    if (!manifest.some((m) => m.id === state.ref)) state.ref = manifest[0].id;
    await loadRef();
    if (document.fonts) document.fonts.ready.then(fit);
  } catch (err) { showError(err); }
}
function showError(err) {
  $("#canvas").innerHTML = `<p style="padding:20px">Could not load data: ${esc(err.message)}. Serve this folder over HTTP, not file://.</p>`;
  console.error(err);
}
init();
