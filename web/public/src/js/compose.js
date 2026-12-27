// Kartu "Rakit menu": semua bagian dipilih sekaligus, pratinjau langsung, sekali simpan.
(async () => {
  const d = await api("/api/custom/compose").catch(() => null);
  if (!d) return;
  const value = { ...d.value };
  const root = document.querySelector("#compose");
  root.innerHTML = `<section class="card kc glass"><header class="kc-head"><span class="kc-ico">${ico("sliders")}</span><div class="kc-titles"><h3>Rakit menu</h3><small>Padukan header, offer, media, tombol, dan posisi teks, lalu simpan sekali</small></div></header>
  <div class="kc-body"><div class="combo">${Object.entries(d.parts)
    .map(([k, p]) => `<label class="field"><span>${esc(p.label)}</span><select data-k="${k}">${Object.entries(p.options).map(([v, l]) => `<option value="${v}" ${value[k] === v ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></label>`)
    .join("")}</div>
  <div class="mut small">Perintah yang sama di bot: <code id="cbCmd"></code></div>
  <div class="wa-bubble" id="cbPrev"></div>
  <button class="btn pri full" id="cbSave">Simpan kombinasi</button></div></section>`;
  let seq = 0;
  async function preview() {
    const n = ++seq;
    document.querySelector("#cbCmd").textContent =
      `.setmenu --header ${value.header} --media ${value.media} --tombol ${value.mode} --offer ${value.offer} --teks ${value.textIn} --format ${value.format} --gaya ${value.gaya}`;
    const draft = { compose: true, variant: value.gaya, header: value.header, showBanner: value.header !== "none", mode: value.mode, textIn: value.textIn, sidecar: { kind: value.media }, offerOn: value.offer === "on" };
    const r = await api("/api/custom/menu/preview", { method: "POST", body: { menu: draft } }).catch(() => null);
    if (!r || n !== seq) return;
    const p = r.preview ?? r;
    const media = value.media !== "none" ? `<div class="mut small">↳ dikirim dulu: ${esc(d.parts.media.options[value.media])}</div>` : "";
    document.querySelector("#cbPrev").innerHTML = `${media}${p.offer ? `<div class="badge b-warn">Offer: ${esc(p.offer)}</div>` : ""}${p.headerLabel ? `<div><b>${esc(p.headerLabel)}</b></div>` : ""}${p.text ? `<pre>${esc(p.text)}</pre>` : ""}<pre class="mut small">${esc(p.footer || "")}</pre>${value.mode === "text" ? "" : `<div class="row">${(p.buttons || []).map(b => `<span class="chip">${esc(b.label)}</span>`).join("")}</div>`}`;
  }
  for (const s of root.querySelectorAll("select"))
    s.onchange = () => {
      value[s.dataset.k] = s.value;
      preview();
    };
  document.querySelector("#cbSave").onclick = async () => {
    const r = await run(() => api("/api/custom/compose", { method: "POST", body: value }), "Kombinasi disimpan");
    if (r) setTimeout(() => location.reload(), 700); // kartu lain memuat ulang nilai yang baru
  };
  preview();
})();
