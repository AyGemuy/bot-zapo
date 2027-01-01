// Pemilih template (satu ketuk, semua gaya ikut) + kombinasi sendiri (opsional, dilipat).
(async () => {
  const root = document.querySelector("#compose");
  const [pk, d, gc] = await Promise.all([
    api("/api/custom/pack").catch(() => null),
    api("/api/custom/compose").catch(() => null),
    api("/api/custom/gamecard").catch(() => null)
  ]);
  if (!pk || !d) return;
  const bubble = p =>
    `${p.headerLabel ? `<div><b>${esc(p.headerLabel)}</b></div>` : ""}${p.offer ? `<div class="badge b-warn">Offer: ${esc(p.offer)}</div>` : ""}${p.text ? `<pre>${esc(p.text)}</pre>` : ""}<pre class="mut small">${esc(p.footer || "")}</pre>${p.mode === "text" ? "" : `<div class="row" style="flex-wrap:wrap">${(p.buttons || []).map(b => `<span class="chip">${esc(b.label)}</span>`).join("")}</div>`}`;
  const value = { ...d.value };
  const [curLook = "", curShape = "", curSet = ""] = String(pk.active || "").split(".");
  const pick = { look: curLook || "neoxr", shape: curShape, set: curSet };
  const packId = () => (pick.set ? `${pick.look}.${pick.shape}.${pick.set}` : pick.shape ? `${pick.look}.${pick.shape}` : pick.look);
  const groups = pk.shapes.reduce((g, x) => ((g[x.group] ??= []).push(x), g), {});
  const opt = (v, label, now) => `<option value="${esc(v)}" ${v === now ? "selected" : ""}>${esc(label)}</option>`;
  root.innerHTML = `<section class="card kc glass" id="packCard"><header class="kc-head"><span class="kc-ico">${ico("palette")}</span><div class="kc-titles"><h3>Template</h3><small>1. Pilih tampilan · 2. Atur bentuk bila perlu · 3. Tekan Pakai. Semua gaya langsung mengikuti.</small></div></header>
  <div class="kc-body">
  <input type="search" id="pkFind" placeholder="Cari tampilan… (mis. neoxr, lokasi, offer)" aria-label="Cari tampilan">
  <div class="tgrid pack-grid">${pk.packs
    .map(p => `<button type="button" class="tcard ${pick.look === p.id ? "on" : ""}" data-pack="${esc(p.id)}" aria-pressed="${pick.look === p.id}"><b>${esc(p.label)}</b><span class="mut small">${esc(p.desc)}</span><span class="mut small">${esc(p.info)} · ${esc(p.theme)}</span></button>`)
    .join("")}</div>
  <div class="combo">
    <label class="field"><span>Bentuk kiriman</span><select id="pkShape">${opt("", "Bawaan tampilan", pick.shape)}${Object.entries(groups)
      .map(([g, list]) => `<optgroup label="${esc(g)}">${list.map(x => opt(x.id, x.label, pick.shape)).join("")}</optgroup>`)
      .join("")}</select></label>
    <label class="field"><span>Isi tombol</span><select id="pkSet">${opt("", "Bawaan tampilan", pick.set)}${pk.sets.map(x => opt(x.id, x.label, pick.set)).join("")}</select></label>
  </div>
  <div class="wa-bubble" id="pkPrev"></div>
  <div class="mut small" id="pkNote"></div>
  <div class="row" style="flex-wrap:wrap"><button type="button" class="btn pri" id="pkSave">Pakai template ini</button><button type="button" class="btn" id="pkNeoxr">Kembali ke Neoxr</button></div></div></section>
  <details class="adv" id="comboBox"><summary>Kombinasi sendiri</summary><section class="card kc glass"><div class="kc-body"><div class="combo">${Object.entries(d.parts)
    .map(([k, p]) => `<label class="field"><span>${esc(p.label)}</span><select data-k="${k}">${Object.entries(p.options).map(([v, l]) => `<option value="${esc(v)}" ${value[k] === v ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></label>`)
    .join("")}</div>
  <div class="wa-bubble" id="cbPrev"></div>
  <button class="btn pri full" id="cbSave">Simpan kombinasi</button></div></section></details>
  <details class="adv" id="deepBox" open><summary>Rakit menu sampai akar (tema, bingkai, huruf, daftar, offer)</summary><section class="card kc glass"><div class="kc-body">
  <p class="mut small">Semua bagian tampilan. Sama persis dengan <code>.setmenu rakit</code> di bot — pilih, simpan, langsung berlaku.</p>
  ${Object.entries(d.rakit?.groups || {}).map(([g, list]) => `<div class="combo"><div class="mut small" style="grid-column:1/-1"><b>${esc(g)}</b></div>${list.map(x => `<label class="field"><span>${esc(x.label)}</span><select data-r="${esc(x.key)}">${Object.entries(x.options).map(([v, l]) => `<option value="${esc(v)}" ${d.rakit.value[x.key] === v ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></label>`).join("")}</div>`).join("")}
  <label class="field"><span>Teks menu (kosongkan = bawaan tema)</span><textarea id="menuTpl" rows="5" placeholder="{greeting} {user} …">${esc(d.menuText?.template || "")}</textarea></label>
  <button class="btn pri full" id="deepSave">Simpan rakit menu</button></div></section></details>
  <section class="card kc glass" id="gcCard"><header class="kc-head"><span class="kc-ico">${ico("image")}</span><div class="kc-titles"><h3>Kartu Game/RPG</h3><small>Tema warna, bingkai, dan gaya untuk semua kartu hasil API game/RPG (tebak-lagu, slot, trivia, rank, level).</small></div></header>
  <div class="kc-body">
  <div class="combo">
    <label class="field"><span>Tema kartu</span><select id="gcTheme">${Object.entries(gc?.themes || {}).map(([v, l]) => `<option value="${esc(v)}" ${gc?.card?.theme === v ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></label>
    <label class="field"><span>Bingkai kartu</span><select id="gcFrame">${Object.entries(gc?.frames || {}).map(([v, l]) => `<option value="${esc(v)}" ${gc?.card?.frame === v ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></label>
    <label class="field"><span>Gaya kartu</span><select id="gcStyle">${Object.entries(gc?.styles || {}).map(([v, l]) => `<option value="${esc(v)}" ${gc?.card?.style === v ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></label>
    <label class="field"><span>Huruf kartu</span><select id="gcFont">${Object.entries(gc?.fonts || {}).map(([v, l]) => `<option value="${esc(v)}" ${gc?.card?.font === v ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></label>
    <label class="field"><span>Berlaku untuk</span><select id="gcScope">${Object.entries(gc?.scopes || {}).map(([v, l]) => `<option value="${esc(v)}" ${gc?.card?.scope === v ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></label>
  </div>
  <div id="gcPrev" style="margin:10px 0;border-radius:16px;overflow:hidden;border:1px solid var(--line,rgba(255,255,255,.1))"><iframe id="gcFramePv" title="Pratinjau kartu" style="width:100%;height:260px;border:0;background:#06070d" sandbox="allow-same-origin"></iframe></div>
  <div class="mut small" id="gcNote"></div>
  <button class="btn pri full" id="gcSave">Simpan kartu game/RPG</button></div></section>`;
  hydrateIcons(root);
  let pseq = 0;
  async function packPreview() {
    const n = ++pseq;
    const id = packId();
    document.querySelector("#pkNote").innerHTML = `${id === pk.active ? "Sedang dipakai. " : "Belum disimpan. "}Di bot: <code>.setmenu paket ${esc(id)}</code>`;
    const r = await api("/api/custom/pack/preview", { method: "POST", body: { id } }).catch(() => null);
    if (r && n === pseq) document.querySelector("#pkPrev").innerHTML = bubble(r.preview);
  }
  async function usePack(id) {
    const r = await run(() => api("/api/custom/pack", { method: "POST", body: { id } }), "Template dipakai");
    if (r) setTimeout(() => location.reload(), 600); // kartu lanjutan memuat ulang nilai yang baru
  }
  const cards = [...root.querySelectorAll("[data-pack]")];
  for (const b of cards)
    b.onclick = () => {
      pick.look = b.dataset.pack;
      for (const x of cards) {
        x.classList.toggle("on", x === b);
        x.setAttribute("aria-pressed", String(x === b));
      }
      packPreview();
    };
  document.querySelector("#pkFind").oninput = e => {
    const q = e.target.value.trim().toLowerCase();
    for (const x of cards) x.hidden = Boolean(q) && !x.textContent.toLowerCase().includes(q);
  };
  document.querySelector("#pkShape").onchange = e => ((pick.shape = e.target.value), packPreview());
  document.querySelector("#pkSet").onchange = e => ((pick.set = e.target.value), packPreview());
  document.querySelector("#pkSave").onclick = () => usePack(packId());
  document.querySelector("#pkNeoxr").onclick = () => usePack("neoxr");
  packPreview();
  let seq = 0;
  async function preview() {
    const n = ++seq;
    const draft = { compose: true, variant: value.gaya, header: value.header, showBanner: value.header !== "none", mode: value.mode, textIn: value.textIn, theme: value.tema, offerOn: value.offer === "on", buttonSet: value.set, sheet: value.sheet === "on" };
    const r = await api("/api/custom/menu/preview", { method: "POST", body: { menu: draft } }).catch(() => null);
    if (r && n === seq) document.querySelector("#cbPrev").innerHTML = bubble(r.preview ?? r);
  }
  for (const s of root.querySelectorAll("select[data-k]"))
    s.onchange = () => {
      value[s.dataset.k] = s.value;
      preview();
    };
  document.querySelector("#cbSave").onclick = async () => {
    const r = await run(() => api("/api/custom/compose", { method: "POST", body: value }), "Kombinasi disimpan");
    if (r) setTimeout(() => location.reload(), 600);
  };
  preview();

  // ── rakit dalam: satu sumber dengan .setmenu rakit ──
  const deep = { ...(d.rakit?.value || {}) };
  for (const s of root.querySelectorAll("select[data-r]")) s.onchange = () => ((deep[s.dataset.r] = s.value), null);
  document.querySelector("#deepSave").onclick = async () => {
    const body = { ...deep, menuTemplate: document.querySelector("#menuTpl").value };
    const r = await run(() => api("/api/custom/compose", { method: "POST", body }), "Rakit menu disimpan");
    if (r) setTimeout(() => location.reload(), 600);
  };

  // ── kartu game/RPG: pratinjau iframe memakai CSS yang sama dengan bot ──
  const gcState = { theme: gc?.card?.theme, frame: gc?.card?.frame, style: gc?.card?.style, font: gc?.card?.font, scope: gc?.card?.scope };
  const sampleBody = `<div style="padding:22px"><div style="background:linear-gradient(160deg,#101a2b,#080b14);border:2px solid #23304a;border-radius:20px;padding:20px;color:#e8f4e5;font-family:Nunito,Arial,sans-serif">
  <div style="display:flex;justify-content:space-between;font-size:11px;letter-spacing:2px;opacity:.8;text-transform:uppercase"><span>${esc(pk?.active || "bot")} · game card</span><span>NOW PLAYING</span></div>
  <h1 style="font-size:26px;margin:10px 0 4px">Tebak Judul Lagu</h1>
  <p style="opacity:.7;font-size:13px;margin:0 0 12px">Contoh kartu game/RPG dengan tema &amp; bingkai pilihanmu.</p>
  <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px dashed #23304a;font-size:14px"><b style="opacity:.6">Player</b><span>Budi</span></div>
  <div style="display:flex;justify-content:space-between;padding:8px 0;font-size:14px"><b style="opacity:.6">Skor</b><span>1.250</span></div></div></div>`;
  let gseq = 0;
  async function gcPreview() {
    const n = ++gseq;
    const r = await api("/api/custom/gamecard/preview", { method: "POST", body: gcState }).catch(() => null);
    if (!r || n !== gseq) return;
    const doc = document.querySelector("#gcFramePv");
    if (doc) doc.srcdoc = `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;background:#06070d;color:#e8f4e5}body{position:relative;min-height:260px}${r.css}</style></head><body><div class="gc-tint"></div><div class="gc-frame"></div><div class="gc-brand">${esc(pk?.active || "bot")}</div>${sampleBody}</body></html>`;
    document.querySelector("#gcNote").innerHTML = `Sekarang: ${esc(r.summary)}`;
  }
  for (const [id, key] of [["#gcTheme", "theme"], ["#gcFrame", "frame"], ["#gcStyle", "style"], ["#gcFont", "font"], ["#gcScope", "scope"]])
    document.querySelector(id).onchange = e => ((gcState[key] = e.target.value), gcPreview());
  document.querySelector("#gcSave").onclick = async () => {
    const r = await run(() => api("/api/custom/gamecard", { method: "POST", body: gcState }), "Kartu game/RPG disimpan");
    if (r) gcPreview();
  };
  gcPreview();
})();
