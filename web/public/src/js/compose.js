// Pemilih template (satu ketuk, semua gaya ikut) + kombinasi sendiri (opsional, dilipat).
(async () => {
  const root = document.querySelector("#compose");
  const [pk, d] = await Promise.all([api("/api/custom/pack").catch(() => null), api("/api/custom/compose").catch(() => null)]);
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
  <button class="btn pri full" id="cbSave">Simpan kombinasi</button></div></section></details>`;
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
})();
