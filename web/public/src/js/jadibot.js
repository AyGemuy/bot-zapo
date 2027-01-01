// Halaman Jadibot: ringkasan status, tabel kontrol penuh (mulai/stop/jeda/lanjut/restart/hapus),
// label, dan log per sub-bot. Semua aksi langsung ke API yang sama dengan perintah .jadibot.
const badge = s =>
  `<span class="badge ${
    s === "ONLINE"
      ? "b-ok"
      : ["PAIRING", "CONNECTING", "RECONNECTING"].includes(s)
        ? "b-warn"
        : ["EXPIRED"].includes(s)
          ? "b-err"
          : s === "PAUSED"
            ? "b-warn"
            : ""
  }">${esc(s)}</span>`;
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
let search = "";
let openLog = "";
setInterval(() => {
  for (const el of document.querySelectorAll("[data-exp]")) {
    const s = Math.max(0, Math.round((+el.dataset.exp - Date.now()) / 1e3));
    el.textContent = s ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : "habis";
  }
}, 1e3);

/** Ringkasan angka di atas tabel. */
function drawStats(st) {
  const el = $("#stat");
  if (!el) return;
  if (!st) {
    el.innerHTML = "";
    return;
  }
  const items = [
    ["Total", st.total, ""],
    ["Online", st.online, "b-ok"],
    ["Offline", st.offline, ""],
    ["Dijeda", st.paused, "b-warn"],
    ["Pairing", st.pairing, "b-warn"],
    ["Batas", st.max || "∞", ""]
  ];
  el.innerHTML = items
    .map(
      ([label, value, cls]) =>
        `<div class="card glass" style="padding:10px 14px;min-width:96px"><div class="mut small">${label}</div><div style="font-weight:800;font-size:20px">${esc(String(value))}</div>${cls ? `<span class="badge ${cls}">${label}</span>` : ""}</div>`
    )
    .join("");
}

async function load() {
  const d = await api("/api/jadibot");
  $("#cnt").textContent = d.bots.length;
  drawStats(d.stats);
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
  const q = search.trim().toLowerCase();
  const list = d.bots.filter(
    b => !q || `${b.number} ${b.label || ""} ${b.status}`.toLowerCase().includes(q)
  );
  tb.innerHTML = "";
  if (!list.length) {
    tb.innerHTML = `<tr><td colspan="7" class="empty">${d.bots.length ? "Tidak ada yang cocok." : "Belum ada jadibot."}</td></tr>`;
    return;
  }
  for (const b of list) {
    const tr = document.createElement("tr");
    const label = b.label ? `<div class="mut small">${esc(b.label)}</div>` : "";
    const err = b.lastError
      ? `<div class="mut small" style="color:var(--err,#f87171)">${esc(b.lastError)}</div>`
      : "";
    tr.innerHTML = `<td><b>${esc(b.number)}</b>${label}</td><td>${badge(b.status)}${err}</td><td>${b.uptime ? fmtDur(b.uptime / 1000) : "—"}</td><td class="mut small">${esc(b.mode || "pair")}${b.ready ? " · sesi ada" : " · belum pairing"}</td><td class="mut small">${esc(b.platform || "")}</td><td><div class="row" style="justify-content:flex-end;flex-wrap:wrap">${
      b.status === "ONLINE" || ["CONNECTING", "RECONNECTING"].includes(b.status)
        ? `<button class="btn sm" data-a="restart">${ico("refresh")}Restart</button><button class="btn sm" data-a="stop">${ico("pause")}Stop</button>`
        : `<button class="btn sm pri" data-a="${b.paused ? "resume" : "start"}">${ico("play")}${b.paused ? "Lanjut" : "Mulai"}</button>`
    }${b.paused ? "" : `<button class="btn sm" data-a="pause">${ico("pause")}Jeda</button>`}<button class="btn sm" data-a="log">${ico("list")}Log</button><button class="btn sm" data-a="label">${ico("edit")}Label</button><button class="btn sm dng" data-a="delete">${ico("trash")}Hapus</button></div></td>`;
    tr.querySelectorAll("button").forEach(
      btn => (btn.onclick = () => act(b.number, btn.dataset.a))
    );
    tb.appendChild(tr);
    if (openLog === b.number) {
      const logRow = document.createElement("tr");
      const logs = b.logs?.length ? b.logs : [];
      logRow.innerHTML = `<td colspan="7" class="mut small" style="white-space:pre-wrap">${
        logs.length
          ? esc(
              logs
                .slice(-15)
                .map(
                  l =>
                    `${new Date(l.at).toLocaleTimeString("id-ID")}  ${l.event.padEnd(8)} ${l.detail}`
                )
                .join("\n")
            )
          : "Belum ada catatan."
      }</td>`;
      tb.appendChild(logRow);
    }
  }
}

async function act(num, a) {
  if (a === "delete" && !confirm(`Hapus jadibot ${num} beserta sesinya?`)) return;
  if (a === "log") {
    openLog = openLog === num ? "" : num;
    const r = await run(() => api(`/api/jadibot/${num}/logs`), "");
    if (r?.logs) {
      const all = await api("/api/jadibot");
      const row = all.bots.find(b => b.number === num);
      if (row) row.logs = r.logs;
    }
    load();
    return;
  }
  if (a === "label") {
    const label = prompt(`Label untuk ${num} (kosongkan untuk menghapus):`, "");
    if (label === null) return;
    await run(
      () => api(`/api/jadibot/${num}/label`, { method: "POST", body: { label } }),
      "Label disimpan"
    );
    load();
    return;
  }
  const path =
    a === "delete"
      ? `/api/jadibot/${num}`
      : a === "start"
        ? "/api/jadibot/start"
        : `/api/jadibot/${num}/${a}`;
  const body = a === "start" ? { number: num, mode: "pair" } : {};
  await run(
    () => api(path, { method: a === "delete" ? "DELETE" : "POST", body }),
    a === "delete"
      ? "Dihapus"
      : a === "stop"
        ? "Dihentikan"
        : a === "pause"
          ? "Dijeda"
          : a === "resume"
            ? "Dilanjutkan"
            : a === "start"
              ? "Jadibot dimulai"
              : "Direstart"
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
const srch = $("#q");
if (srch)
  srch.oninput = () => {
    search = srch.value;
    load().catch(() => {});
  };
load().catch(() => {});
setInterval(() => load().catch(() => {}), 2500);
