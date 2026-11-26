let qrAt = 0;
async function load() {
  const s = await api("/api/session");
  const c = s.connection, ok = c.status === "open";
  $("#stat").innerHTML = `<div class="big">${ok ? "Terhubung" : esc(c.status)}</div><div class="row"><span class="badge ${ok ? "b-ok" : "b-warn"}">${esc(c.status)}</span><span class="badge">${s.registered ? "sudah login" : "belum login"}</span></div>${c.reason ? `<p class="small mut">Alasan terakhir: ${esc(c.reason)} ${c.code ?? ""}</p>` : ""}`;
  if (ok || s.registered) { $("#qrbox").className = "empty"; $("#qrbox").textContent = "Tidak diperlukan — bot sudah login."; }
  else if (s.pairing.hasQr) {
    if (Date.now() - qrAt > 15000 || !$("#qrbox img")) { qrAt = Date.now(); const q = await api("/api/session/qr").catch(() => null); if (q) $("#qrbox").innerHTML = `<div class="qr"><img alt="QR" src="${q.dataUrl}"></div><p class="small mut">Scan di WhatsApp → Perangkat tertaut. QR berganti otomatis.</p>`; }
  } else { $("#qrbox").className = "empty"; $("#qrbox").textContent = "Menunggu QR dari WhatsApp…"; }
  if (s.pairing.code && s.pairing.codeAgeSec < 180) $("#pcode").innerHTML = `<div class="code">${esc(s.pairing.code)}</div><p class="small mut">Berlaku ±3 menit (dibuat ${s.pairing.codeAgeSec}s lalu)</p>`;
  const m = s.migration, bk = s.backups;
  $("#mig").innerHTML = (m?.status === "migrated" ? `<p>✓ Dimigrasikan dari Baileys: <b>${esc(m.account)}</b><br><span class="mut small">${new Date(m.at).toLocaleString("id-ID")}</span></p>` : m?.status === "failed" ? `<p class="l-error">Migrasi gagal: ${esc(m.error)}</p>` : `<p class="mut">Tidak ada migrasi pada boot ini.</p>`) +
    (bk.length ? `<table><tbody>${bk.map(b => `<tr><td>${esc(b.name)}</td><td class="mut small">${esc(b.kind)}<br>${new Date(b.at).toLocaleString("id-ID")}</td></tr>`).join("")}</tbody></table>` : "");
}
$("#pf").addEventListener("submit", async e => {
  e.preventDefault();
  const r = await run(() => api("/api/session/pair", { method: "POST", body: { number: $("#num").value } }));
  if (r) $("#pcode").innerHTML = `<div class="code">${esc(r.code)}</div><p class="small mut">Masukkan di WhatsApp dalam ±3 menit.</p>`;
});
$("#reconnect").onclick = () => run(() => api("/api/session/reconnect", { method: "POST", body: {} }), "Menghubungkan ulang…");
$("#relogin").onclick = () => confirm("Logout perangkat ini dan mulai pairing baru? Sesi lama dipindah ke cadangan.") && run(() => api("/api/session/logout", { method: "POST", body: { confirm: true } }), "Proses logout dimulai…");
$("#restart").onclick = () => confirm("Hentikan proses bot sekarang?") && run(() => api("/api/session/restart", { method: "POST", body: { confirm: true } }), "Proses dihentikan");
load().catch(() => {}); setInterval(() => load().catch(() => {}), 2500);
