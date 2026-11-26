const card = (title, html) => `<div class="card"><h3>${title}</h3>${html}</div>`;
async function load() {
  const s = await api("/api/status");
  const c = s.connection, ok = c.status === "open";
  const memPct = Math.round(s.memory.rss / s.memory.systemTotal * 100);
  $("#cards").innerHTML =
    card("Koneksi", `<div class="big">${ok ? "Online" : esc(c.status)}</div><div class="row"><span class="badge ${ok ? "b-ok" : "b-warn"}">${esc(c.status)}</span>${c.reason ? `<span class="small mut">${esc(c.reason)}</span>` : ""}</div><p class="small mut">${s.user ? "Akun: " + esc(s.user.id) : s.registered === false ? "Belum login — buka halaman Sesi & Pairing" : ""}</p>`) +
    card("Uptime", `<div class="big">${fmtDur(s.uptimeSec)}</div><p class="small mut">Node ${esc(s.system.node)} · PID ${s.system.pid}</p>`) +
    card("Memori", `<div class="big">${fmtBytes(s.memory.rss)}</div><div class="bar"><div style="width:${memPct}%"></div></div><p class="small mut">Heap ${fmtBytes(s.memory.heapUsed)} / ${fmtBytes(s.memory.heapTotal)} · RAM sistem ${fmtBytes(s.memory.systemFree)} bebas</p>`) +
    card("Data", `<div class="row"><div><div class="big">${s.counts.users}</div><span class="small mut">user</span></div><div><div class="big">${s.counts.groups}</div><span class="small mut">grup</span></div><div><div class="big">${s.counts.commands}</div><span class="small mut">perintah</span></div></div>`) +
    card("Jadibot", `<div class="big">${s.counts.jadibotOnline}/${s.counts.jadibot}</div><p class="small mut">online / terdaftar · <a href="/jadibot">kelola</a></p>`) +
    card("Mesin", `<div class="big">zapo-js ${esc(s.zapo.version)}</div><p class="small mut">VoIP: ${s.zapo.voip ? "aktif" : "nonaktif"} · ${esc(s.system.platform)} · ${s.system.cpus} CPU · load ${s.load.map(x => x.toFixed(2)).join(" ")}</p>`) +
    (s.web ? card("Web", `<div class="big">:${s.web.port}</div><p class="small mut">${esc(s.web.host)}</p>`) : "");
  const m = s.migration;
  $("#mig").textContent = m?.status === "migrated" ? `Migrasi Baileys→zapo OK (${m.account}), cadangan: ${m.legacyBackup}` : m?.status === "failed" ? `Migrasi gagal: ${m.error}` : "";
  const l = await api("/api/logs?limit=12");
  const t = $("#tail"); t.innerHTML = l.logs.map(e => `<div class="l-${e.level}"><span class="t">${new Date(e.ts).toLocaleTimeString("id-ID", { hour12: false })}</span>${ansiToHtml(e.raw)}</div>`).join(""); t.scrollTop = t.scrollHeight;
}
$("#sendf").addEventListener("submit", async e => {
  e.preventDefault();
  await run(() => api("/api/send", { method: "POST", body: { to: $("#to").value, text: $("#text").value } }), "Pesan terkirim"); $("#text").value = "";
});
$("#reconnect").onclick = () => run(() => api("/api/session/reconnect", { method: "POST", body: {} }), "Menghubungkan ulang…");
load().catch(() => {}); setInterval(() => load().catch(() => {}), 5000);
