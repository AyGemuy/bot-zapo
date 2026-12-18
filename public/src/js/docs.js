// Docs API: pohon folder/file bertingkat sesuai path, tampilan grid/daftar, pagination, dan tombol "Coba" ke playground.
const { $, esc, ICON, store, req, nav, copy } = St;
nav("docs");

const st = { path: "", q: "", page: 1, size: 24, view: store.get("st_view", "grid") };
let data = null;
let busy = 0;

const rootPath = () =>
  decodeURIComponent(location.pathname.replace(/^\/docs\/?/, "")).replace(/\/+$/, "");
function readUrl() {
  const u = new URLSearchParams(location.search);
  st.path = rootPath();
  st.q = u.get("q") || "";
  st.page = +u.get("page") || 1;
  st.size = [12, 24, 48, 96].includes(+u.get("size")) ? +u.get("size") : +store.get("st_size", 24);
  st.view = u.get("view") === "list" || u.get("view") === "grid" ? u.get("view") : st.view;
}
function url(path = st.path, extra = {}) {
  const p = { q: st.q, page: st.page, size: st.size, view: st.view, ...extra };
  const u = new URLSearchParams();
  if (p.q) u.set("q", p.q);
  if (p.page > 1) u.set("page", p.page);
  if (p.size !== 24) u.set("size", p.size);
  const qs = u.toString();
  return `/docs${path ? "/" + path.split("/").map(encodeURIComponent).join("/") : ""}${qs ? "?" + qs : ""}`;
}
function go(path, extra = {}, replace = false) {
  const next = url(path, extra);
  history[replace ? "replaceState" : "pushState"](null, "", next);
  load();
}

async function load() {
  const my = ++busy;
  readUrl();
  $("#q").value = st.q;
  $("#size").value = String(st.size);
  $("#vgrid").classList.toggle("on", st.view === "grid");
  $("#vlist").classList.toggle("on", st.view === "list");
  const box = $("#items");
  box.className = `st-items ${st.view}`;
  box.innerHTML = '<p class="st-meta">Memuat…</p>';
  let d;
  try {
    // path yang merupakan file → tampilkan isi folder induknya + panel detail
    d = await req(
      `/api/docs/tree?${new URLSearchParams({ path: st.path, q: st.q, page: st.page, size: st.size })}`
    );
  } catch (e) {
    if (my === busy) box.innerHTML = `<div class="st-empty">${esc(e.message)}</div>`;
    return;
  }
  if (my !== busy) return;
  let listing = d;
  if (d.kind === "file") {
    const parent = d.path.split("/").slice(0, -1).join("/");
    listing = await req(
      `/api/docs/tree?${new URLSearchParams({ path: parent, q: st.q, page: st.page, size: st.size })}`
    );
    if (my !== busy) return;
  }
  data = listing;
  render(listing, d);
  if (d.kind === "file" || d.kind === "both") openEntry(st.path);
  else closeSheet(true);
}

function crumbs(d) {
  const parts = [`<a href="${url("", { page: 1, q: "" })}" data-go="">/api</a>`];
  d.crumbs.forEach((c, i) => {
    parts.push("<s>›</s>");
    parts.push(
      i === d.crumbs.length - 1 && !(data && data.kind === "file")
        ? `<b>${esc(c.name)}</b>`
        : `<a href="${url(c.path, { page: 1, q: "" })}" data-go="${esc(c.path)}">${esc(c.name)}</a>`
    );
  });
  return parts.join(" ");
}

function itemHtml(it) {
  const sel = it.type === "file" && it.id === st.path;
  if (it.type === "folder")
    return `<a class="st-item folder" href="${url(it.id, { page: 1, q: "" })}" data-go="${esc(it.id)}"><span class="st-ico">${ICON.folder}</span><span class="tx"><div class="nm">${esc(it.name)}/</div><div class="sb">${it.count} endpoint</div></span></a>`;
  return `<a class="st-item file${sel ? " sel" : ""}" href="${url(it.id, { page: 1, q: "" })}" data-go="${esc(it.id)}"><span class="st-ico">${ICON.file}</span><span class="tx"><div class="nm">${esc(it.name)}</div><div class="sb"><span class="st-m ${it.method === "POST" ? "post" : ""}">${it.method}</span>${it.params} param${it.required ? ` · ${it.required} wajib` : ""}</div></span><span class="st-tryl" data-try="${esc(it.id)}">Coba ▸</span></a>`;
}

function pager(d) {
  if (d.pages <= 1) return "";
  const out = [];
  const add = (label, p, on = false, dis = false) =>
    out.push(
      `<button type="button" data-p="${p}" class="${on ? "on" : ""}" ${dis ? "disabled" : ""}>${label}</button>`
    );
  add("‹", d.page - 1, false, d.page <= 1);
  const win = new Set([1, d.pages, d.page - 1, d.page, d.page + 1]);
  let last = 0;
  for (let p = 1; p <= d.pages; p++) {
    if (!win.has(p)) continue;
    if (p - last > 1) out.push("<span style='align-self:center;color:var(--muted)'>…</span>");
    add(p, p, p === d.page);
    last = p;
  }
  add("›", d.page + 1, false, d.page >= d.pages);
  return out.join("");
}

function render(d, top) {
  $("#crumbs").innerHTML = crumbs(top);
  const here = top.path || "";
  $("#sub").textContent = here
    ? top.kind === "file"
      ? `/api/${here} — endpoint`
      : `/api/${here} — ${top.endpoints} endpoint`
    : "Jelajahi endpoint seperti folder dan file. Pilih file lalu coba langsung di playground.";
  document.title = `${here ? "/api/" + here : "Dokumentasi API"} • Docs`;
  $("#meta").textContent = d.query
    ? `${d.total} hasil untuk “${d.query}” (pencarian di semua subfolder)`
    : `${d.total} item • halaman ${d.page} dari ${d.pages}`;
  $("#items").innerHTML = d.items.length
    ? d.items.map(itemHtml).join("")
    : `<div class="st-empty">${d.query ? "Tidak ada hasil." : "Folder kosong."}</div>`;
  $("#pager").innerHTML = pager(d);
}

/* panel detail endpoint */
async function openEntry(id) {
  let e;
  try {
    e = await req(`/api/docs/entry?id=${encodeURIComponent(id)}`);
  } catch {
    return;
  }
  const tags = (arr, req_ = []) =>
    arr.length
      ? arr
          .map(p => `<span class="st-tag${req_.includes(p) ? " req" : ""}">${esc(p)}</span>`)
          .join("")
      : '<span class="st-meta">—</span>';
  const q = e.params.length ? "?" + e.required.map(p => `${p}=…`).join("&") : "";
  const curl = `curl "${e.url}${q}"`;
  $("#spn").innerHTML =
    `<button class="btn sm x" id="sx" type="button" aria-label="Tutup">✕</button>
    <span class="st-m ${e.method === "POST" ? "post" : ""}">${e.method}</span>
    <h2>/api/${esc(e.id)}</h2>
    <p class="st-meta">Kategori ${esc(e.cat)} · jenis ${esc(e.kind)}</p>
    <div class="st-row" style="margin:12px 0"><a class="btn pri" href="/playground?path=${encodeURIComponent(e.id)}">Coba di Playground ▸</a><button class="btn" id="scp" type="button">Salin cURL</button></div>
    <div class="st-kv">
      <h4>Parameter (${e.params.length})</h4><div class="st-tags">${tags(e.params, e.required)}</div>
      <h4>Wajib</h4><div class="st-tags">${tags(e.required, e.required)}</div>
      <h4>Kunci respons</h4><div class="st-tags">${tags(e.resp)}</div>
      <h4>Contoh</h4><pre class="st-pre">${esc(curl)}</pre>
      ${e.children ? `<h4>Subfolder</h4><a class="btn sm" href="${url(e.id + "/", {})}" data-go="${esc(e.id)}" id="sub-f">Buka folder ${esc(e.name)}/</a>` : ""}
    </div>`;
  $("#sheet").classList.add("open");
  $("#sx").onclick = () => closeSheet();
  $("#scp").onclick = () => copy(curl, "cURL disalin");
}
function closeSheet(silent) {
  $("#sheet").classList.remove("open");
  if (!silent && data) {
    const here = st.path;
    const parent = data.path ?? "";
    if (here && here !== parent) go(parent, {}, true);
  }
}

/* event */
document.addEventListener("click", ev => {
  const t = ev.target.closest("[data-try]");
  if (t) {
    ev.preventDefault();
    ev.stopPropagation();
    return void (location.href = `/playground?path=${encodeURIComponent(t.dataset.try)}`);
  }
  const a = ev.target.closest("[data-go]");
  if (a && !ev.metaKey && !ev.ctrlKey && ev.button === 0) {
    ev.preventDefault();
    st.page = 1;
    return go(a.dataset.go, { page: 1, q: "" });
  }
  const b = ev.target.closest("#pager [data-p]");
  if (b && !b.disabled) {
    st.page = +b.dataset.p;
    go(st.path, { page: st.page }, true);
    scrollTo({ top: 0, behavior: "smooth" });
  }
});
$("#sbg").onclick = () => closeSheet();
document.addEventListener("keydown", e => e.key === "Escape" && closeSheet());
let tm;
$("#q").addEventListener("input", e => {
  clearTimeout(tm);
  tm = setTimeout(() => {
    st.q = e.target.value.trim();
    go(st.path.split("/").slice(0, d_depth()).join("/"), { page: 1, q: st.q }, true);
  }, 250);
});
// pencarian di folder yang sedang dilihat (bila path file, di folder induknya)
const d_depth = () => (data ? (data.path ? data.path.split("/").length : 0) : 0);
$("#size").onchange = e => {
  st.size = +e.target.value;
  store.set("st_size", st.size);
  go(st.path, { page: 1, size: st.size }, true);
};
$("#vgrid").innerHTML = ICON.grid + "Grid";
$("#vlist").innerHTML = ICON.list + "Daftar";
for (const v of ["grid", "list"])
  $("#v" + v).onclick = () => {
    st.view = v;
    store.set("st_view", v);
    $("#items").className = `st-items ${v}`;
    $("#vgrid").classList.toggle("on", v === "grid");
    $("#vlist").classList.toggle("on", v === "list");
  };
window.addEventListener("popstate", load);
load();
