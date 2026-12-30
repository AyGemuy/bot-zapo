// Pemilih template (satu ketuk, semua gaya ikut) + kombinasi sendiri (opsional, dilipat).
(async () => {
  const root = document.querySelector("#compose");
  const [pk, d] = await Promise.all([api("/api/custom/pack").catch(() => null), api("/api/custom/compose").catch(() => null)]);
  if (!pk || !d) return;
  const bubble = p =>
    `${p.headerLabel ? `<div><b>${esc(p.headerLabel)}</b></div>` : ""}${p.offer ? `<div class="badge b-warn">Offer: ${esc(p.offer)}</div>` : ""}${p.text ? `<pre>${esc(p.text)}</pre>` : ""}<pre class="mut small">${esc(p.footer || "")}</pre>${p.mode === "text" ? "" : `<div class="row" style="flex-wrap:wrap">${(p.buttons || []).map(b => `<span class="chip">${esc(b.label)}</span>`).join("")}</div>`}`;
  const value = { ...d.value };
  root.innerHTML = `<section class="card kc glass" id="packCard"><header class="kc-head"><span class="kc-ico">${ico("palette")}</span><div class="kc-titles"><h3>Template</h3><small>Pilih satu. Tema, bingkai pesan, menu, header, dan tombol langsung mengikuti.</small></div></header>
  <div class="kc-body"><div class="tgrid pack-grid">${pk.packs
    .map(p => `<button type="button" class="tcard ${pk.active === p.id ? "on" : ""}" data-pack="${esc(p.id)}" aria-pressed="${pk.active === p.id}"><b>${esc(p.label)}</b><span class="mut small">${esc(p.desc)}</span><span class="mut small">${esc(p.info)} · ${esc(p.theme)}</span></button>`)
    .join("")}</div>
  <div class="mut small" id="pkNote">${pk.active ? `Di bot: <code>.setmenu paket ${esc(pk.active)}</code>` : "Sedang memakai kombinasi sendiri."}</div>
  <div class="wa-bubble" id="pkPrev"></div></div></section>
  <details class="adv" id="comboBox"><summary>Kombinasi sendiri</summary><section class="card kc glass"><div class="kc-body"><div class="combo">${Object.entries(d.parts)
    .map(([k, p]) => `<label class="field"><span>${esc(p.label)}</span><select data-k="${k}">${Object.entries(p.options).map(([v, l]) => `<option value="${esc(v)}" ${value[k] === v ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></label>`)
    .join("")}</div>
  <div class="wa-bubble" id="cbPrev"></div>
  <button class="btn pri full" id="cbSave">Simpan kombinasi</button></div></section></details>`;
  hydrateIcons(root);
  const active = pk.packs.find(p => p.id === pk.active);
  const pkPrev = document.querySelector("#pkPrev");
  if (active) pkPrev.innerHTML = bubble(active.preview);
  else pkPrev.remove();
  for (const b of root.querySelectorAll("[data-pack]"))
    b.onclick = async () => {
      const r = await run(() => api("/api/custom/pack", { method: "POST", body: { id: b.dataset.pack } }), "Template dipakai");
      if (r) setTimeout(() => location.reload(), 600); // kartu lanjutan memuat ulang nilai yang baru
    };
  let seq = 0;
  async function preview() {
    const n = ++seq;
    const draft = { compose: true, variant: value.gaya, header: value.header, showBanner: value.header !== "none", mode: value.mode, textIn: value.textIn, theme: value.tema, offerOn: value.offer === "on", buttonSet: value.set, sheet: value.sheet === "on" };
    const r = await api("/api/custom/menu/preview", { method: "POST", body: { menu: draft } }).catch(() => null);
    if (r && n === seq) document.querySelector("#cbPrev").innerHTML = bubble(r.preview ?? r);
  }
  for (const s of root.querySelectorAll("select"))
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
