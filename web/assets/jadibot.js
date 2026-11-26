let watching = null;
const badge = s => `<span class="badge ${s === "ONLINE" ? "b-ok" : s === "PAIRING" ? "b-warn" : ""}">${esc(s)}</span>`;
function pendingView(p) {
  if (!p) return "";
  if (p.qr) return `<div class="row" style="align-items:flex-start"><div class="qr"><img alt="QR" src="${p.qr}"></div><div><b>Scan QR di WhatsApp nomor tujuan</b><p class="mut small">Percobaan ${p.attempt ?? 1}/${p.max ?? "?"} · Perangkat tertaut → Tautkan perangkat</p></div></div>`;
  if (p.code) return `<div class="code">${esc(p.code)}</div><p class="mut small">Masukkan di WhatsApp: Perangkat tertaut → Tautkan dengan nomor telepon (percobaan ${p.attempt ?? 1}/${p.max ?? "?"})</p>`;
  return `<p class="mut">Menunggu kode dari WhatsApp…</p>`;
}
async function load() {
  const d = await api("/api/jadibot");
  $("#cnt").textContent = d.bots.length;
  const pend = d.bots.find(b => b.pending && (b.pending.qr || b.pending.code || b.pending.mode));
  $("#pend").innerHTML = pend ? `<b>${esc(pend.number)}</b> ${pendingView(pend.pending)}` : "";
  const tb = $("#rows"); tb.innerHTML = "";
  if (!d.bots.length) { tb.innerHTML = `<tr><td colspan="5" class="empty">Belum ada jadibot.</td></tr>`; return; }
  for (const b of d.bots) {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td><b>${esc(b.number)}</b></td><td>${badge(b.status)}</td><td>${b.uptime ? fmtDur(b.uptime / 1000) : "—"}</td><td class="mut small">${esc(b.platform || "")}</td><td class="row" style="justify-content:flex-end"><button class="btn sm" data-a="restart">Restart</button><button class="btn sm" data-a="stop">Stop</button><button class="btn sm dng" data-a="delete">Hapus</button></td>`;
    tr.querySelectorAll("button").forEach(btn => btn.onclick = () => act(b.number, btn.dataset.a));
    tb.appendChild(tr);
  }
}
async function act(num, a) {
  if (a === "delete" && !confirm(`Hapus jadibot ${num} beserta sesinya?`)) return;
  const path = a === "delete" ? `/api/jadibot/${num}` : `/api/jadibot/${num}/${a}`;
  await run(() => api(path, { method: a === "delete" ? "DELETE" : "POST", body: {} }), a === "delete" ? "Dihapus" : a === "stop" ? "Dihentikan" : "Direstart");
  load();
}
$("#af").addEventListener("submit", async e => {
  e.preventDefault();
  const r = await run(() => api("/api/jadibot/start", { method: "POST", body: { number: $("#num").value, mode: $("#mode").value } }), "Jadibot dimulai");
  if (r) load();
});
load().catch(() => {}); setInterval(() => load().catch(() => {}), 2500);
