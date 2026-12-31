// Saklar fitur: pohon direktori (kategori → folder → file → perintah) dengan paginasi per file.
let F = null,
  q = "",
  only = "all", // all | off
  page = 1,
  per = 12;
const PER_CHOICES = [8, 12, 20, 40];

/** Ratakan data API jadi daftar file terurut: { cat, catDisabled, dir, file, cmds[] }. */
function buildFiles() {
  const ql = q.trim().toLowerCase();
  const out = [];
  for (const c of F.categories) {
    const byFile = new Map();
    for (const x of c.commands) {
      const off = c.disabled || x.disabled;
      if (only === "off" && !off) continue;
      const hay = `${x.name} ${x.file || ""} ${c.name} ${x.description || ""}`.toLowerCase();
      if (ql && !hay.includes(ql)) continue;
      const f = x.file || "(tanpa file)";
      if (!byFile.has(f)) byFile.set(f, []);
      byFile.get(f).push(x);
    }
    for (const [f, cmds] of byFile) {
      const i = f.lastIndexOf("/");
      out.push({
        cat: c.name,
        catDisabled: c.disabled,
        dir: i < 0 ? "" : f.slice(0, i),
        file: i < 0 ? f : f.slice(i + 1),
        cmds
      });
    }
  }
  out.sort(
    (a, b) =>
      a.cat.localeCompare(b.cat) || a.dir.localeCompare(b.dir) || a.file.localeCompare(b.file)
  );
  return out;
}
function pagerHtml(pages) {
  // 1 … 4 [5] 6 … 20 — tombol angka ringkas
  const set = new Set([1, pages, page - 1, page, page + 1]);
  const nums = [...set].filter(n => n >= 1 && n <= pages).sort((a, b) => a - b);
  let last = 0;
  const btns = nums
    .map(n => {
      const gap = n - last > 1 ? '<span class="mut">…</span>' : "";
      last = n;
      return `${gap}<button class="btn sm ${n === page ? "pri" : ""}" data-pg="${n}" aria-label="Halaman ${n}" ${n === page ? 'aria-current="page"' : ""}>${n}</button>`;
    })
    .join("");
  return `<div class="pgbar"><div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn sm" data-pg="${page - 1}" aria-label="Sebelumnya" ${page <= 1 ? "disabled" : ""}>‹</button>${btns}<button class="btn sm" data-pg="${page + 1}" aria-label="Berikutnya" ${page >= pages ? "disabled" : ""}>›</button></div><span class="mut small">Halaman ${page} / ${pages}</span></div>`;
}
function draw() {
  const total = F.categories.reduce((n, c) => n + c.commands.length, 0),
    off =
      F.disabledCommands.length +
      F.categories.filter(c => c.disabled).reduce((n, c) => n + c.commands.length, 0);
  const files = buildFiles();
  const pages = Math.max(1, Math.ceil(files.length / per));
  page = Math.min(Math.max(1, page), pages);
  const slice = files.slice((page - 1) * per, page * per);
  let html = "",
    lastCat = null,
    lastDir = null;
  for (const f of slice) {
    if (f.cat !== lastCat) {
      const c = F.categories.find(x => x.name === f.cat);
      const offN = c.commands.filter(x => x.disabled).length;
      html += `<div class="ftree-cat"><span class="fname">📁 ${esc(f.cat)}<span class="mut small"> · ${c.commands.length} perintah${offN ? ` · ${offN} mati` : ""}</span></span><label class="sw"><input type="checkbox" data-cat="${esc(f.cat)}" ${c.disabled ? "" : "checked"} aria-label="${esc(f.cat)}"><span></span></label></div>`;
      lastCat = f.cat;
      lastDir = null;
    }
    if (f.dir !== lastDir) {
      html += `<div class="ftree-dir mut small">${esc(f.dir || "/")}</div>`;
      lastDir = f.dir;
    }
    html += `<div class="ftree-file ${f.catDisabled ? "dim" : ""}"><div class="ftree-fn small">📄 ${esc(f.file)}</div>${f.cmds
      .map(
        x =>
          `<div class="setrow"><span>.${esc(x.name)}${x.select ? ' <span class="badge b-ok">pilih</span>' : ""}<br><span class="mut small">${esc((x.description || "").slice(0, 80))}</span></span><label class="sw"><input type="checkbox" data-cmd="${esc(x.name)}" ${x.disabled ? "" : "checked"} aria-label="${esc(x.name)}"><span></span></label></div>`
      )
      .join("")}</div>`;
  }
  const bar = `<div class="row" style="flex-wrap:wrap;gap:10px;margin-bottom:14px"><div class="input-ico grow" style="min-width:200px"><i data-ico="search"></i><input id="fq" placeholder="Cari perintah, file, atau kategori…" value="${esc(q)}"></div>
    <select id="fonly" style="width:auto;flex:none"><option value="all"${only === "all" ? " selected" : ""}>Semua</option><option value="off"${only === "off" ? " selected" : ""}>Dimatikan saja</option></select>
    <select id="fper" style="width:auto;flex:none" aria-label="Item per halaman">${PER_CHOICES.map(n => `<option value="${n}"${n === per ? " selected" : ""}>${n} file / hal</option>`).join("")}</select></div>`;
  $("#root").innerHTML = kc({
    i: "power",
    t: "Fitur",
    s: `${total} perintah · ${off} dimatikan · ${files.length} file`,
    id: "fcard",
    body: `${bar}<div class="ftree">${html || '<div class="mut">Tidak ada hasil.</div>'}</div>${files.length > per ? pagerHtml(pages) : ""}`,
    foot: "Owner tetap bisa memakai fitur yang dimatikan. Perubahan berlaku langsung."
  });
  hydrateIcons($("#root"));
  const fq = $("#fq");
  fq.oninput = () => {
    q = fq.value;
    page = 1;
    const pos = fq.selectionStart;
    draw();
    const n = $("#fq");
    n.focus();
    n.setSelectionRange(pos, pos);
  };
  $("#fonly").onchange = e => {
    only = e.target.value;
    page = 1;
    draw();
  };
  $("#fper").onchange = e => {
    per = Number(e.target.value) || 12;
    page = 1;
    draw();
  };
  $$("[data-pg]").forEach(b => {
    b.onclick = () => {
      page = Number(b.dataset.pg);
      draw();
      $("#fcard")?.scrollIntoView({ block: "start", behavior: "smooth" });
    };
  });
  $$("[data-cat]").forEach(i => (i.onchange = () => set("category", i.dataset.cat, !i.checked)));
  $$("[data-cmd]").forEach(i => (i.onchange = () => set("command", i.dataset.cmd, !i.checked)));
}
async function set(type, name, disabled) {
  const r = await run(
    () => api("/api/features", { method: "POST", body: { type, name, disabled } }),
    disabled ? "Dimatikan" : "Dihidupkan"
  );
  if (r) F = r;
  draw();
}
api("/api/features").then(d => {
  F = d;
  draw();
});
