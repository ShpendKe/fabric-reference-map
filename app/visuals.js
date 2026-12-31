/* Drawings, interactive examples, and the walkthrough. Loaded before app.js and uses its helpers at run time.
   Texts and scenes are in visuals.yaml. */

/* ---------- Drawings ---------- */
const CELL_W = 125, CELL_H = 88, BOX_W = 98, BOX_H = 62;
const boxOf = ([, , c, r]) => ({ x: 9 + c * CELL_W, y: 8 + r * CELL_H });

// A box sits between two boxes of the same row, so the arrow has to go over it
const overBox = (a, b, nodes) => Math.abs(a[2] - b[2]) === 2 && a[3] === b[3] && Object.values(nodes).some((n) => n[2] === 1 && n[3] === a[3]);
// Straight line between two boxes, cut off at the box edges
function edgePath(a, b, nodes) {
  if (overBox(a, b, nodes)) {
    const p = boxOf(a), q = boxOf(b);
    return `M${p.x + BOX_W / 2} ${p.y - 2}C${p.x + BOX_W / 2} ${p.y - 34} ${q.x + BOX_W / 2} ${q.y - 34} ${q.x + BOX_W / 2} ${q.y - 3}`;
  }
  const p = boxOf(a), q = boxOf(b);
  const ax = p.x + BOX_W / 2, ay = p.y + BOX_H / 2, dx = q.x - p.x, dy = q.y - p.y;
  const t = Math.min(dx ? (BOX_W / 2) / Math.abs(dx) : Infinity, dy ? (BOX_H / 2) / Math.abs(dy) : Infinity);
  const len = Math.hypot(dx, dy), pad = 3 / len;
  const at = (k) => `${(ax + dx * k).toFixed(1)} ${(ay + dy * k).toFixed(1)}`;
  return `M${at(t + pad)}L${at(1 - t - pad)}`;
}

// steps: list of lists with "a" (light up) and "a>b" (light up and animate)
function sceneSvg(nodes, steps, at) {
  const parse = (s) => s.split(">");
  const active = steps[at] || [];
  const on = new Set(active.flatMap(parse));
  const seen = new Set(steps.slice(0, at + 1).flat().flatMap(parse));
  const edges = [...new Set(steps.flat().filter((s) => s.includes(">")))];
  const past = new Set(steps.slice(0, at + 1).flat());
  const rows = Math.max(...Object.values(nodes).map((n) => n[3])) + 1;
  const top = edges.some((s) => { const [a, b] = parse(s).map((k) => nodes[k]); return a[3] === 0 && overBox(a, b, nodes); }) ? 24 : 0;
  const line = (s) => {
    const [a, b] = parse(s), hot = active.includes(s);
    // The opposite direction is running right now, so this one would cover it
    if (!hot && active.includes(`${b}>${a}`)) return "";
    const d = edgePath(nodes[a], nodes[b], nodes);
    return `<path class="sc-e ${hot ? "hot" : past.has(s) ? "past" : ""}" d="${d}" marker-end="url(#${hot ? "sc-ah" : "sc-a"})"/>${hot && !reducedMotion() ? `<circle class="sc-dot" r="4"><animateMotion dur="1.5s" repeatCount="indefinite" path="${d}"/></circle>` : ""}`;
  };
  const box = ([k, n]) => {
    const { x, y } = boxOf(n), lines = String(n[1]).split("|");
    return `<g class="sc-n ${on.has(k) ? "on" : seen.has(k) ? "" : "off"}"><rect x="${x}" y="${y}" width="${BOX_W}" height="${BOX_H}" rx="10"/>
      <svg x="${x + BOX_W / 2 - 9}" y="${y + 6}" width="18" height="18" viewBox="0 0 24 24">${ICONS[n[0]] || ICONS.app}</svg>
      ${lines.map((t, i) => `<text x="${x + BOX_W / 2}" y="${y + (lines.length > 1 ? 37 : 43) + i * 14}">${esc(t)}</text>`).join("")}</g>`;
  };
  return `<svg class="scene" viewBox="0 ${-top} 366 ${rows * CELL_H - 10 + top}" aria-hidden="true"><defs>
    ${["sc-a", "sc-ah"].map((m) => `<marker id="${m}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="10" markerHeight="10" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10z"/></marker>`).join("")}</defs>
    ${edges.map(line).join("")}${Object.entries(nodes).map(box).join("")}</svg>`;
}
function sceneFor(id, at) {
  const s = state.visuals.scenes?.[id];
  return s ? sceneSvg(s.nodes, s.steps, at) : "";
}

/* ---------- Interactive examples ---------- */
const demoState = {};
const pick = (act, val, label, on) => `<button class="dm-b" data-act="${act}" data-val="${esc(val)}" aria-pressed="${on}">${esc(label)}</button>`;
const act = (name, label, off) => `<button class="dm-go" data-act="${name}" ${off ? "disabled" : ""}>${esc(label)}</button>`;

const DEMOS = {
  move: {
    init: () => ({ src: 3, copy: 3, mir: 3 }),
    act(s, a, _v, redraw) {
      if (a === "add" && s.src < 8) {
        s.src++;
        setTimeout(() => { s.mir = s.src; redraw(); }, 1200);
      }
      if (a === "run") s.copy = s.src;
      if (a === "reset") Object.assign(s, this.init());
    },
    view(s) {
      const rows = (n, cls) => `<span class="dm-rows ${cls}">${Array.from({ length: n }, (_, i) => `<i class="${i > 2 ? "new" : ""}"></i>`).join("")}</span>`;
      const card = (name, n, cls, status, stored) => `<div class="dm-card ${n < s.src ? "late" : "ok"}"><b>${name}</b>${rows(n, cls)}<span class="dm-st">${status}</span><small>${stored}</small></div>`;
      const miss = s.src - s.copy;
      return `<div class="dm-src"><b>Source database</b>${rows(s.src, "")}<span class="dm-st">${s.src} orders</span></div>
        <div class="dm-acts">${act("add", "Add an order", s.src >= 8)}${act("run", "Run the copy job", !miss)}${act("reset", "Reset", s.src === 3)}</div>
        <div class="dm-three">
          ${card("Copy job", s.copy, "", miss ? `${miss} missing until the next run` : "Up to date", "Own copy in OneLake")}
          ${card("Shortcut", s.src, "ghost", "Always current", "Pointer only, no copy")}
          ${card("Mirroring", s.mir, "", s.mir < s.src ? "Syncing..." : "Up to date", "Replica in OneLake")}
        </div>
        <p class="dm-say">${miss ? "The shortcut shows the new order at once because it reads the source. Mirroring follows shortly after. The copy job waits for its next run." : "All three show the same orders. Add one to see the difference."}</p>
        <p class="hint-line">Simplified. In practice, shortcuts point to files and tables in lakes, other Fabric items, or Dataverse. For a relational database you choose between copying and mirroring.</p>`;
    },
  },

  read: {
    init: () => ({ mode: "directlake", data: 1, imp: 1 }),
    act(s, a, v) {
      if (a === "mode") s.mode = v;
      if (a === "land") s.data++;
      if (a === "refresh") s.imp = s.data;
    },
    view(s) {
      const shown = s.mode === "import" ? s.imp : s.data, old = shown < s.data;
      const M = {
        import: { mid: [copy2(s.imp), "copy"], steps: old ? [["mid>rep"]] : [["tab>mid", "mid>rep"]],
          say: old ? `The report still shows load ${s.imp}. The model holds a full copy, and that copy is only renewed by a refresh.` : "A refresh copies the whole table into the model. Queries are fast, but large tables take time and memory to refresh." },
        directquery: { mid: ["No data,|only the model", "function"], steps: [["rep>mid", "mid>tab"]],
          say: "Nothing is stored in the model. Each visual sends a query to the source, so data is current, but reports are usually slower." },
        directlake: { mid: [`Reads load ${s.data}|from OneLake`, "bolt"], steps: [["tab>mid", "mid>rep"]],
          say: "The model only notes which files are current. It then loads the needed columns into memory. No full copy, and query speed is similar to Import." },
      };
      function copy2(n) { return `Full copy|of load ${n}`; }
      const m = M[s.mode];
      const nodes = { tab: ["table", `OneLake table|load ${s.data}`, 0, 0], mid: [m.mid[1], m.mid[0], 1, 0], rep: ["chart", `Report shows|load ${shown}`, 2, 0] };
      return `<div class="dm-pick">${pick("mode", "import", "Import", s.mode === "import")}${pick("mode", "directquery", "DirectQuery", s.mode === "directquery")}${pick("mode", "directlake", "Direct Lake", s.mode === "directlake")}</div>
        ${sceneSvg(nodes, m.steps, 0)}
        <div class="dm-acts">${act("land", "New data arrives")}${s.mode === "import" ? act("refresh", "Refresh the model", !old) : ""}</div>
        <p class="dm-say ${old ? "warn" : ""}">${esc(m.say)}</p>
        <p class="hint-line">Direct Lake follows new data by itself when automatic updates are on. Otherwise a quick refresh updates the file list.</p>`;
    },
  },

  store: {
    init: () => ({ want: "files" }),
    act(s, a, v) { if (a === "want") s.want = v; },
    view(s) {
      const W = {
        files: ["Files, Spark, and machine learning", "lakehouse", "Keeps raw files and tables side by side. Your team works in notebooks, and SQL users can still read the tables."],
        sql: ["A data warehouse in T-SQL", "warehouse", "Write everything in T-SQL, with transactions across several tables and star schemas."],
        events: ["Logs, sensors, and live events", "eventhouse", "Made for time-stamped data that arrives all the time and is searched within seconds."],
        app: ["An app that reads and writes", "sqldb", "A normal SQL database for many small transactions. A copy lands in OneLake for analytics."],
      };
      const [, hit, why] = W[s.want];
      return `<p class="dm-q">What do you want to work with?</p><div class="dm-pick col">${Object.entries(W).map(([k, w]) => pick("want", k, w[0], k === s.want)).join("")}</div>
        <div class="dm-stores">${Object.values(W).map(([, id]) => { const it = get(id)?.item; return it ? `<button class="dm-store ${id === hit ? "on" : ""}" data-open="${id}">${icon(it.icon)}<b>${esc(it.name)}</b></button>` : ""; }).join("")}</div>
        <p class="dm-say">${esc(why)}</p>
        <p class="hint-line">Based on the ${learnLink("https://learn.microsoft.com/fabric/fundamentals/decision-guide-data-store", "Microsoft decision guide")}. It also covers Cosmos DB in Fabric for NoSQL data. Many solutions use more than one store.</p>`;
    },
  },

  security: {
    init: () => ({ who: "rep" }),
    act(s, a, v) { if (a === "who") s.who = v; },
    view(s) {
      const cols = ["Country", "Customer", "Revenue", "Margin"];
      const data = [["Germany", "Acme AG", "1,200", "18%"], ["France", "Contoso", "900", "22%"], ["Germany", "Fabrikam", "450", "15%"], ["Italy", "Tailspin", "700", "31%"]];
      const P = {
        rep: ["Sales rep, Germany", (r) => r[0] === "Germany", [3], "The role grants the table with two limits: only rows for Germany, and no Margin column."],
        fin: ["Finance analyst", () => true, [], "The role grants the whole table without limits."],
        none: ["Viewer without a role", () => false, [0, 1, 2, 3], "No role grants this table, so there is nothing to read. Here the DefaultReader role, which can give broad read access, was removed."],
        con: ["Workspace Contributor", () => true, [], "Admins, Members, and Contributors can already read everything in the workspace, so the roles don't limit them. Give people who only read the Viewer role."],
      };
      const [, see, hidden, why] = P[s.who];
      const n = data.filter(see).length;
      return `<div class="dm-pick">${Object.entries(P).map(([k, p]) => pick("who", k, p[0], k === s.who)).join("")}</div>
        <div class="tbl-wrap"><table class="demo sec"><thead><tr>${cols.map((c, i) => `<th class="${hidden.includes(i) ? "hid" : ""}">${c}</th>`).join("")}</tr></thead>
        <tbody>${data.map((r) => `<tr>${r.map((c, i) => see(r) && !hidden.includes(i) ? `<td>${c}</td>` : '<td class="hid" aria-label="hidden">•••</td>').join("")}</tr>`).join("")}</tbody></table></div>
        <p class="dm-say">${n} of ${data.length} rows visible. ${esc(why)}</p>
        <p class="hint-line">Hidden cells are drawn here only to compare. A real query returns just the allowed rows and columns. One exception: row rules also apply to Contributors when the SQL analytics endpoint runs in user identity mode.</p>`;
    },
  },

  alert: {
    temps: [-20, -20, -19, -12, -19, -20, -20, -18, -14, -12, -11, -10, -10, -11, -13, -17, -19, -20, -20, -20],
    init: () => ({ limit: -15, mins: 0 }),
    act(s, a, v) { if (a === "limit") s.limit = Number(v); if (a === "mins") s.mins = Number(v); },
    // One reading every 2 minutes. 0 minutes means "every time the condition is met".
    fires(s) {
      const out = [];
      let start = -1;
      this.temps.forEach((t, i) => {
        if (t <= s.limit) { start = -1; return; }
        if (start < 0) start = i;
        const held = (i - start) * 2;
        if (s.mins === 0 || held === s.mins) out.push(i);
      });
      return out;
    },
    view(s) {
      const X = (i) => 34 + i * 17, Y = (t) => 14 + (-8 - t) * 10;
      const f = this.fires(s);
      const pts = this.temps.map((t, i) => `${X(i)},${Y(t)}`).join(" ");
      const say = !f.length ? "No message. The temperature never stays above the limit long enough."
        : s.mins === 0 ? `${f.length} messages: one for each reading above the limit, even for the short spike when somebody opened the door.`
        : `${f.length} ${f.length === 1 ? "message" : "messages"}. A short spike is ignored when it ends before the ${s.mins} minutes are over.`;
      return `<svg class="dm-chart" viewBox="0 0 366 160" role="img" aria-label="Freezer temperature over 38 minutes. ${esc(say)}">
          ${[-10, -15, -20].map((t) => `<line class="grid" x1="30" x2="360" y1="${Y(t)}" y2="${Y(t)}"/><text x="26" y="${Y(t) + 4}" text-anchor="end">${t}°</text>`).join("")}
          <line class="lim" x1="30" x2="360" y1="${Y(s.limit)}" y2="${Y(s.limit)}"/><polyline points="${pts}"/>
          ${f.map((i) => `<circle class="fire" cx="${X(i)}" cy="${Y(this.temps[i])}" r="6"/>`).join("")}
          <text x="34" y="156">0 min</text><text x="357" y="156" text-anchor="end">38 min</text></svg>
        <label class="dm-range">Limit <output>${s.limit} °C</output><input type="range" min="-19" max="-9" step="1" value="${s.limit}" data-act="limit"></label>
        <label class="dm-range">Must last <output>${s.mins ? `${s.mins} min` : "any time"}</output><input type="range" min="0" max="16" step="2" value="${s.mins}" data-act="mins"></label>
        <p class="dm-say ${f.length > 3 ? "warn" : ""}">${esc(say)}</p>
        <p class="hint-line"><span class="fire-key"></span> A message goes out. The readings are made up.</p>`;
    },
  },
};

const demoMeta = (id) => state.visuals.demos.find((d) => d.id === id);
function demoHtml(id) {
  demoState[id] ||= DEMOS[id].init();
  return `<div class="dm" data-demo="${id}">${DEMOS[id].view(demoState[id])}</div>`;
}
function drawDemo(id) {
  document.querySelectorAll(`.dm[data-demo="${id}"]`).forEach((el) => {
    // Keep the slider or button in use focused while its surroundings are redrawn
    const a = el.contains(document.activeElement) ? document.activeElement.dataset : null;
    el.innerHTML = DEMOS[id].view(demoState[id]);
    if (a?.act) (el.querySelector(`[data-act="${a.act}"]${a.val ? `[data-val="${a.val}"]` : ""}`) || el).focus?.({ preventScroll: true });
  });
}
function runDemo(el, val) {
  const id = el.closest(".dm").dataset.demo;
  DEMOS[id].act(demoState[id], el.dataset.act, val, () => drawDemo(id));
  drawDemo(id);
}
// Examples that belong to a component, shown in its panel
function demosFor(id) {
  return state.visuals.demos.filter((d) => d.items.includes(id)).map((d) =>
    `<section class="dx try"><h4>Try it: ${esc(d.title)}</h4><p>${esc(d.text)}</p>${demoHtml(d.id)}</section>`).join("");
}
function showDemos() {
  endTour();
  state.back = false;
  state.openId = null;
  openDrawer(`<span class="kicker">Learn by trying</span><h3>Try it yourself</h3>
    <p class="plain">Six short examples for the parts that are hardest to picture.</p>
    ${state.visuals.demos.map((d) => `<button class="dm-pickcard" ${d.id === "medallion" ? 'data-medal="0"' : `data-demo-open="${d.id}"`}>${icon(d.icon)}<span><b>${esc(d.title)}</b>${esc(d.text)}</span></button>`).join("")}`, "var(--accent)");
}
function showDemo(id) {
  const d = demoMeta(id);
  openDrawer(`<button class="back" data-demos>← All examples</button><span class="kicker">Try it yourself</span><h3>${esc(d.title)}</h3><p class="plain">${esc(d.text)}</p>${demoHtml(id)}
    <h4>Read more about</h4><div class="links">${linkBtns(d.items.filter(get))}</div>`, "var(--accent)");
}

/* ---------- Walkthrough of a path ---------- */
// Arrows between two neighboring stages. Helpers such as the gateway are not a stage, so follow them through.
function stageLinks(u, from, to) {
  const inStage = new Set(u.stages.flat());
  const links = u.links.map((l) => l.split(" ")).flatMap(([a, dir, b]) => (dir === "<>" ? [[a, b], [b, a]] : [[a, b]]));
  const reach = (id, seen = new Set()) => links.filter(([a]) => a === id).flatMap(([, b]) =>
    inStage.has(b) ? [b] : seen.has(b) ? [] : reach(b, seen.add(b)));
  return from.flatMap((a) => [...new Set(reach(a))].filter((b) => to.includes(b)).map((b) => [a, b]));
}
// Break a name into two short lines for a drawing
function twoLines(name) {
  const fit = (t) => (t.length > 15 ? `${t.slice(0, 14)}…` : t);
  if (name.length <= 15) return name;
  const words = name.split(" ");
  let a = words.shift();
  while (words.length && `${a} ${words[0]}`.length <= 14) a += ` ${words.shift()}`;
  return words.length ? `${fit(a)}|${fit(words.join(" "))}` : fit(a);
}
function showTour(at = 0) {
  const u = selected();
  if (!u?.stages) return;
  const n = u.stages.length;
  at = Math.max(0, Math.min(n - 1, at));
  state.back = false;
  state.openId = null;
  const labels = u.id === mainPath() ? state.arch.main.steps || [] : [];
  const nodes = {}, hot = [], skip = at > 1 && !stageLinks(u, u.stages[at - 1], u.stages[at]).length;
  // Show the steps before and after. If the arrow comes from two steps earlier, start there.
  const first = Math.max(0, Math.min(skip ? at - 2 : at - 1, n - 3));
  const cols = u.stages.slice(first, first + 3);
  const most = Math.max(...cols.map((c) => c.length));
  cols.forEach((ids, c) => ids.forEach((id, r) => {
    const it = get(id)?.item;
    if (it) nodes[`${c}:${id}`] = [it.icon, twoLines(it.name), c, r + (most - ids.length) / 2];
  }));
  cols.forEach((ids, c) => [1, 2].forEach((d) => cols[c + d] && (d === 1 || !stageLinks(u, cols[c + 1], cols[c + d]).length)
    && stageLinks(u, ids, cols[c + d]).forEach(([a, b]) => hot.push([c + d, `${c}:${a}>${c + d}:${b}`]))));
  const cur = at - first;
  const now = u.stages[at].map((id) => `${cur}:${id}`);
  // Arrows into the current stage move. On the first stage, only its own components light up.
  const into = hot.filter(([c]) => c === cur).map(([, s]) => s);
  const rest = hot.filter(([c]) => c !== cur).map(([, s]) => s);
  const svg = sceneSvg(nodes, [now.concat(into), rest.concat(Object.keys(nodes))], 0);
  const text = (id) => {
    const it = get(id)?.item || {};
    const note = state.arch.notes?.[id];
    return `<div class="tr-item"><button class="gl-name" data-open="${esc(id)}">${esc(it.name || id)}</button><p>${esc(state.explain.items?.[id]?.plain || it.summary || it.sub || "")}</p>${note ? `<p class="tr-note"><b>In this architecture:</b> ${esc(note)}</p>` : ""}</div>`;
  };
  const nav = `<div class="step-nav"><button data-tour="${at - 1}" ${at ? "" : "disabled"}>← Back</button><span class="step-n">Step ${at + 1} of ${n}</span><button data-tour="${at + 1}" ${at < n - 1 ? "" : "disabled"}>Next →</button></div>`;
  openDrawer(`<span class="kicker">Walkthrough · ${esc(u.name)}</span><h3>${at + 1}. ${esc(labels[at] || u.stages[at].map((id) => get(id)?.item.name || id).join(", "))}</h3>
    <div class="tr-draw">${svg}</div>${nav}
    ${u.stages[at].length > 1 ? `<p class="hint-line">${u.stages[at].length} components in this step. Depending on the source and the goal, you use one or more of them.</p>` : ""}
    ${u.stages[at].map(text).join("")}`, "var(--accent)");
  $("#drawer").scrollTop = 0;
  state.tour = at;
  markTour(u.stages[at]);
}
function endTour() {
  state.tour = null;
  markTour([]);
}
function markTour(ids) {
  document.querySelectorAll("#canvas .tile.now").forEach((t) => t.classList.remove("now"));
  ids.forEach((id) => $(`#canvas .tile[data-id="${CSS.escape(id)}"]`)?.classList.add("now"));
}

/* ---------- Events ---------- */
document.addEventListener("input", (e) => {
  if (e.target.matches('.dm input[type="range"]')) runDemo(e.target, e.target.value);
});
