let st = null;
const KINDS = [
  ["image", "Foto", "JPEG dikodekan ulang hanya bila lolos uji PSNR ≥ 38 dB; PNG lossless"],
  ["video", "Video", "x264 CRF 20 (hampir tak terbedakan). Lebih berat — default mati"],
  ["audio", "Audio", "WAV/AIFF → FLAC lossless; MP3/AAC/OGG hanya buang metadata"]
];
function draw() {
  const c = st.config;
  $("#cfg").innerHTML =
    KINDS.map(
      ([k, t, d]) =>
        `<label class="row" style="flex-wrap:nowrap;align-items:center;justify-content:space-between;gap:16px;cursor:pointer"><span><b>${t}</b><br><small class="mut">${d}</small></span><input type="checkbox" data-k="${k}" ${c[k] ? "checked" : ""} style="width:22px;height:22px;flex:none"></label>`
    ).join("") +
    `<label class="row" style="flex-wrap:nowrap;align-items:center;justify-content:space-between;gap:16px"><span><b>Ukuran minimum</b><br><small class="mut">File lebih kecil dari ini tidak diproses (KB)</small></span><input id="minb" type="number" min="0" max="51200" value="${Math.round(c.minBytes / 1024)}" style="width:120px;flex:none"></label>`;
  $$("#cfg [data-k]").forEach(el => (el.onchange = save));
  $("#minb").onchange = save;
}
async function save() {
  const body = { minBytes: (+$("#minb").value || 0) * 1024 };
  $$("#cfg [data-k]").forEach(el => (body[el.dataset.k] = el.checked));
  const d = await run(() => api("/api/compress", { method: "POST", body }), "Disimpan");
  if (d) {
    st = d;
    draw();
  }
}
$("#file").onchange = async e => {
  const f = e.target.files[0];
  if (!f) return;
  const out = $("#res");
  if (f.size > 12 * 1048576)
    return (out.innerHTML = `<div class="empty">File terlalu besar untuk uji (maks 12 MB).</div>`);
  out.innerHTML = `<div class="empty">Memproses…</div>`;
  const data = await new Promise(r => {
    const fr = new FileReader();
    fr.onload = () => r(fr.result);
    fr.readAsDataURL(f);
  });
  try {
    const r = await fetch("/api/compress/test", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json", "X-Requested-With": "webui" },
      body: JSON.stringify({ data })
    });
    const d = await r.json();
    if (!r.ok) throw new Error(d.error);
    const tile = (t, v, s) =>
      `<div class="card glass"><div class="kc-body"><small class="mut">${t}</small><div class="big">${esc(v)}</div><p class="small mut">${esc(s || "")}</p></div></div>`;
    out.innerHTML =
      tile("Asli", fmtBytes(d.original)) +
      tile("Hasil", fmtBytes(d.size), d.kept ? "dipertahankan (sudah efisien)" : "terkompres") +
      tile("Hemat", `${d.savedPercent}%`, d.method) +
      tile(
        "Kualitas (PSNR)",
        d.psnr == null ? "—" : `${d.psnr} dB`,
        d.psnr >= 38 ? "tak terbedakan" : ""
      );
  } catch (err) {
    out.innerHTML = `<div class="empty">${esc(err.message)}</div>`;
  }
};
api("/api/compress").then(d => {
  st = d;
  draw();
});
