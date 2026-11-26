// Util bersama: API, layout/navigasi, format, toast. Tidak ada innerHTML dengan data mentah (gunakan esc()).
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmtBytes = n => { n = +n || 0; const u = ["B", "KB", "MB", "GB"]; let i = 0; while (n >= 1024 && i < 3) { n /= 1024; i++; } return `${n.toFixed(i ? 1 : 0)} ${u[i]}`; };
const fmtDur = sec => { sec = Math.max(0, Math.floor(sec)); const d = Math.floor(sec / 86400), h = Math.floor(sec % 86400 / 3600), m = Math.floor(sec % 3600 / 60); return d ? `${d}h ${h}j ${m}m` : h ? `${h}j ${m}m` : `${m}m ${sec % 60}d`; };
const fmtTime = ts => new Date(ts).toLocaleString("id-ID", { hour12: false });

async function api(path, { method = "GET", body } = {}) {
  const r = await fetch(path, { method, credentials: "same-origin", headers: { "Content-Type": "application/json", "X-Requested-With": "webui" }, body: body ? JSON.stringify(body) : undefined });
  if (r.status === 401 && !location.pathname.startsWith("/login")) { location.href = "/login"; throw new Error("Belum login"); }
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || `HTTP ${r.status}`);
  return d;
}
let toastTimer;
function toast(msg, type = "") {
  $(".toast")?.remove();
  const t = document.createElement("div");
  t.className = `toast ${type}`; t.textContent = msg; document.body.appendChild(t);
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.remove(), 4000);
}
const run = async (fn, okMsg) => { try { const r = await fn(); if (okMsg) toast(okMsg, "ok"); return r; } catch (e) { toast(e.message, "err"); } };

const NAV = [["/", "Dashboard", "◉"], ["/logs", "Live Log", "☰"], ["/pairing", "Sesi & Pairing", "⌁"], ["/jadibot", "Jadibot", "⚇"], ["/commands", "Perintah", "⌘"], ["/groups", "Grup", "☷"], ["/users", "User", "☺"], ["/settings", "Pengaturan", "⚙"]];
function layout() {
  const main = $("main"); if (!main) return;
  const shell = document.createElement("div"); shell.className = "shell";
  const side = document.createElement("nav"); side.className = "side";
  side.innerHTML = `<div class="brand"><i id="dot"></i><span id="brand">Bot Dashboard</span></div>` +
    NAV.map(([h, t, i]) => `<a href="${h}" class="${location.pathname.replace(/\/$/, "") === h.replace(/\/$/, "") ? "act" : ""}"><span>${i}</span>${t}</a>`).join("") +
    `<div class="sp"></div><button class="btn sm" id="logout">Keluar</button>`;
  const wrap = document.createElement("div"); wrap.style.cssText = "flex:1;min-width:0";
  const top = document.createElement("div"); top.className = "top";
  top.innerHTML = `<button class="menu" aria-label="menu">☰</button><b id="topTitle">Bot Dashboard</b>`;
  main.replaceWith(shell); shell.append(side, wrap); wrap.append(top, main);
  $(".menu", top).onclick = () => side.classList.toggle("open");
  $("#logout").onclick = async () => { await api("/api/logout", { method: "POST" }).catch(() => {}); location.href = "/login"; };
  side.addEventListener("click", e => { if (e.target.closest("a")) side.classList.remove("open"); });
  api("/api/status").then(s => {
    $("#brand").textContent = s.bot.name || "Bot"; $("#topTitle").textContent = s.bot.name || "Bot";
    $("#dot").className = s.connection.status === "open" ? "on" : "";
  }).catch(() => {});
}
// ANSI SGR -> <span> (teks di-escape terlebih dulu)
const ANSI_COL = { 30: "#6b7280", 31: "#ff5d6c", 32: "#2fd27b", 33: "#f5b73b", 34: "#4f8cff", 35: "#c084fc", 36: "#22d3ee", 37: "#e5e7eb", 90: "#6b7280", 91: "#ff7b87", 92: "#58e19a", 93: "#fbcf6b", 94: "#7aa8ff", 95: "#d8a8ff", 96: "#67e8f9", 97: "#fff" };
function ansiToHtml(raw) {
  let out = "", open = false;
  for (const part of String(raw).split(/(\x1b\[[0-9;]*m)/)) {
    const m = /^\x1b\[([0-9;]*)m$/.exec(part);
    if (!m) { out += esc(part); continue; }
    if (open) { out += "</span>"; open = false; }
    const codes = m[1].split(";").map(Number); let style = "";
    for (const c of codes) { if (ANSI_COL[c]) style += `color:${ANSI_COL[c]};`; else if (c === 1) style += "font-weight:700;"; else if (c === 2) style += "opacity:.7;"; }
    if (style) { out += `<span style="${style}">`; open = true; }
  }
  return out + (open ? "</span>" : "");
}
document.addEventListener("DOMContentLoaded", layout);
