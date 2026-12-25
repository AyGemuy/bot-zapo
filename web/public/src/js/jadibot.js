const badge = s =>
  `<span class="badge ${s === "ONLINE" ? "b-ok" : s === "PAIRING" ? "b-warn" : s === "EXPIRED" ? "b-err" : ""}">${esc(s)}</span>`;
const codeTiles = c =>
  `<div class="codebox">${[...String(c)].map(ch => (ch === "-" ? '<span class="sep"></span>' : `<span class="tile">${esc(ch)}</span>`)).join("")}</div>`;
function pendingView(p) {
  if (!p) return "";
  if (p.qr)
    return `<div class="row" style="align-items:flex-start"><div class="qr"><img alt="QR" src="${p.qr}"></div><div><b>Scan QR di WhatsApp nomor tujuan</b><p class="mut small">Percobaan ${p.attempt ?? 1}/${p.max ?? "?"} · Perangkat tertaut → Tautkan perangkat</p></div></div>`;
  if (p.expired)
    return `<p class="mut"><b>Kedaluwarsa.</b> Kode/QR tidak dipakai setelah ${p.max ?? 3}x percobaan, sesi dibatalkan. Tekan <b>Mulai</b> untuk mengulang.</p>`;
  if (p.code)
    return `${codeTiles(p.code)}<p class="mut small" style="text-align:center;margin-top:10px">Masukkan di WhatsApp: Perangkat tertaut → Tautkan dengan nomor telepon (percobaan ${p.attempt ?? 1}/${p.max ?? "?"})${p.expiresAt ? ` · berlaku <span data-exp="${p.expiresAt}">…</span>` : ""}</p>`;
  return `<p class="mut"><span class="spinner"></span> Menunggu kode dari WhatsApp…</p>`;
}
let pendKey = "";
setInterval(() => {
  for (const el of document.querySelectorAll("[data-exp]")) {
    const s = Math.max(0, Math.round((+el.dataset.exp - Date.now()) / 1e3));
    el.textContent = s ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : "habis";
  }
}, 1e3);
async function load() {
  const d = await api("/api/jadibot");
  $("#cnt").textContent = d.bots.length;
  const pend = d.bots.find(b => b.pending && (b.pending.qr || b.pending.code || b.pending.mode));
  const key = pend
    ? JSON.stringify([
        pend.number,
        pend.pending.code,
        pend.pending.qr ? 1 : 0,
        pend.pending.attempt,
        pend.pending.expired ? 1 : 0
      ])
    : "";
  if (key !== pendKey) {
    pendKey = key;
    $("#pend").innerHTML = pend
      ? `<div style="margin-top:14px"><b>${esc(pend.number)}</b></div><div style="margin-top:10px">${pendingView(pend.pending)}</div>`
      : "";
  }
  const tb = $("#rows");
  tb.innerHTML = "";
  if (!d.bots.length) {
    tb.innerHTML = `<tr><td colspan="5" class="empty">Belum ada jadibot.</td></tr>`;
    return;
  }
  for (const b of d.bots) {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td><b>${esc(b.number)}</b></td><td>${badge(b.status)}</td><td>${b.uptime ? fmtDur(b.uptime / 1000) : "—"}</td><td class="mut small">${esc(b.platform || "")}</td><td><div class="row" style="justify-content:flex-end"><button class="btn sm" data-a="restart">${ico("refresh")}Restart</button><button class="btn sm" data-a="stop">${ico("pause")}Stop</button><button class="btn sm dng" data-a="delete">${ico("trash")}Hapus</button></div></td>`;
    tr.querySelectorAll("button").forEach(
      btn => (btn.onclick = () => act(b.number, btn.dataset.a))
    );
    tb.appendChild(tr);
  }
}
async function act(num, a) {
  if (a === "delete" && !confirm(`Hapus jadibot ${num} beserta sesinya?`)) return;
  const path = a === "delete" ? `/api/jadibot/${num}` : `/api/jadibot/${num}/${a}`;
  await run(
    () => api(path, { method: a === "delete" ? "DELETE" : "POST", body: {} }),
    a === "delete" ? "Dihapus" : a === "stop" ? "Dihentikan" : "Direstart"
  );
  load();
}
$("#af").addEventListener("submit", async e => {
  e.preventDefault();
  const r = await run(
    () =>
      api("/api/jadibot/start", {
        method: "POST",
        body: { number: $("#num").value, mode: $("#mode").value }
      }),
    "Jadibot dimulai"
  );
  if (r) load();
});
load().catch(() => {});
setInterval(() => load().catch(() => {}), 2500);
