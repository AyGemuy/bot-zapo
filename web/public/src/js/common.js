// Util bersama + shell UI (header dock, sidebar melengkung, bottom nav, pencarian ⌘K, tema) + mesin gerak (Lenis + GSAP/ScrollTrigger).
// Aturan keamanan: tidak ada innerHTML dengan data mentah — selalu lewat esc().
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s =>
  String(s ?? "").replace(
    /[&<>"']/g,
    c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]
  );
const fmtBytes = n => {
  n = +n || 0;
  const u = ["B", "KB", "MB", "GB"];
  let i = 0;
  while (n >= 1024 && i < 3) {
    n /= 1024;
    i++;
  }
  return `${n.toFixed(i ? 1 : 0)} ${u[i]}`;
};
const fmtDur = sec => {
  sec = Math.max(0, Math.floor(sec));
  const d = Math.floor(sec / 86400),
    h = Math.floor((sec % 86400) / 3600),
    m = Math.floor((sec % 3600) / 60);
  return d ? `${d}h ${h}j ${m}m` : h ? `${h}j ${m}m` : `${m}m ${sec % 60}d`;
};
const fmtTime = ts => new Date(ts).toLocaleString("id-ID", { hour12: false });

/* ---------- ikon (gaya Lucide, stroke) ---------- */
const ICONS = {
  menu: '<line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
  activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  terminal: '<polyline points="4 17 10 11 4 5"/><line x1="12" x2="20" y1="19" y2="19"/>',
  zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
  users:
    '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  sliders:
    '<line x1="4" x2="4" y1="21" y2="14"/><line x1="4" x2="4" y1="10" y2="3"/><line x1="12" x2="12" y1="21" y2="12"/><line x1="12" x2="12" y1="8" y2="3"/><line x1="20" x2="20" y1="21" y2="16"/><line x1="20" x2="20" y1="12" y2="3"/><line x1="2" x2="6" y1="14" y2="14"/><line x1="10" x2="14" y1="8" y2="8"/><line x1="18" x2="22" y1="16" y2="16"/>',
  command: '<path d="M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3"/>',
  logout:
    '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>',
  refresh:
    '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  key: '<circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/>',
  qr: '<rect width="5" height="5" x="3" y="3" rx="1"/><rect width="5" height="5" x="16" y="3" rx="1"/><rect width="5" height="5" x="3" y="16" rx="1"/><path d="M21 16h-3a2 2 0 0 0-2 2v3"/><path d="M21 21v.01"/><path d="M12 7v3a2 2 0 0 1-2 2H7"/><path d="M3 12h.01"/><path d="M12 3h.01"/><path d="M12 16v.01"/><path d="M16 12h1"/><path d="M21 12v.01"/><path d="M12 21v-1"/>',
  send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  trash:
    '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  play: '<polygon points="6 3 20 12 6 21 6 3"/>',
  pause:
    '<rect x="14" y="4" width="4" height="16" rx="1"/><rect x="6" y="4" width="4" height="16" rx="1"/>',
  download:
    '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  alert:
    '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>',
  cpu: '<rect width="16" height="16" x="4" y="4" rx="2"/><rect width="6" height="6" x="9" y="9" rx="1"/><path d="M15 2v2M15 20v2M2 15h2M2 9h2M20 15h2M20 9h2M9 2v2M9 20v2"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  phone:
    '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
  smartphone: '<rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/>',
  bot: '<path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2M20 14h2M15 13v2M9 13v2"/>',
  power: '<path d="M12 2v10"/><path d="M18.4 6.6a9 9 0 1 1-12.77.04"/>',
  database:
    '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5V19A9 3 0 0 0 21 19V5"/><path d="M3 12A9 3 0 0 0 21 12"/>',
  shield:
    '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  ban: '<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>',
  chev: '<path d="m9 18 6-6-6-6"/>',
  archive:
    '<rect width="20" height="5" x="2" y="3" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/>',
  eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  list: '<line x1="8" x2="21" y1="6" y2="6"/><line x1="8" x2="21" y1="12" y2="12"/><line x1="8" x2="21" y1="18" y2="18"/><line x1="3" x2="3.01" y1="6" y2="6"/><line x1="3" x2="3.01" y1="12" y2="12"/><line x1="3" x2="3.01" y1="18" y2="18"/>',
  wifi: '<path d="M12 20h.01"/><path d="M2 8.82a15 15 0 0 1 20 0"/><path d="M5 12.859a10 10 0 0 1 14 0"/><path d="M8.5 16.429a5 5 0 0 1 7 0"/>',
  palette:
    '<circle cx="13.5" cy="6.5" r=".5"/><circle cx="17.5" cy="10.5" r=".5"/><circle cx="8.5" cy="7.5" r=".5"/><circle cx="6.5" cy="12.5" r=".5"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>',
  hash: '<line x1="4" x2="20" y1="9" y2="9"/><line x1="4" x2="20" y1="15" y2="15"/><line x1="10" x2="8" y1="3" y2="21"/><line x1="16" x2="14" y1="3" y2="21"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  crown: '<path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7z"/><path d="M5 20h14"/>',
  star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  image:
    '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21"/>',
  package:
    '<path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
  up: '<path d="m18 15-6-6-6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  hdd: '<line x1="22" x2="2" y1="12" y2="12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/><line x1="6" x2="6.01" y1="16" y2="16"/><line x1="10" x2="10.01" y1="16" y2="16"/>'
};
const ico = (n, size) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${size ? ` width="${size}" height="${size}"` : ""}>${ICONS[n] || ""}</svg>`;

const hydrateIcons = root =>
  $$("[data-ico]", root || document).forEach(e => {
    if (!e.firstChild) e.innerHTML = ico(e.dataset.ico);
  });

/* ---------- API & toast ---------- */
async function api(path, { method = "GET", body } = {}) {
  const r = await fetch(path, {
    method,
    credentials: "same-origin",
    headers: { "Content-Type": "application/json", "X-Requested-With": "webui" },
    body: body ? JSON.stringify(body) : undefined
  });
  if (r.status === 401 && !location.pathname.startsWith("/login")) {
    location.href = "/login";
    throw new Error("Belum login");
  }
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || `HTTP ${r.status}`);
  return d;
}
function toast(msg, type = "") {
  let host = $(".toast-host");
  if (!host) {
    host = document.createElement("div");
    host.className = "toast-host";
    host.setAttribute("role", "status");
    host.setAttribute("aria-live", "polite");
    document.body.appendChild(host);
  }
  const t = document.createElement("div");
  t.className = `toast ${type}`;
  t.innerHTML = ico(type === "err" ? "alert" : type === "ok" ? "check" : "zap");
  const s = document.createElement("span");
  s.textContent = msg;
  t.appendChild(s);
  host.appendChild(t);
  while (host.children.length > 4) host.firstChild.remove();
  const g = window.gsap;
  if (g && !LITE)
    g.fromTo(
      t,
      { opacity: 0, x: 40, scale: 0.94 },
      { opacity: 1, x: 0, scale: 1, duration: 0.45, ease: "back.out(1.6)" }
    );
  setTimeout(() => {
    if (g && !LITE) g.to(t, { opacity: 0, x: 40, duration: 0.3, onComplete: () => t.remove() });
    else t.remove();
  }, 4200);
}
const run = async (fn, okMsg) => {
  try {
    const r = await fn();
    if (okMsg) {
      toast(okMsg, "ok");
      window.dispatchEvent(new Event("st:saved"));
    }
    return r;
  } catch (e) {
    toast(e.message, "err");
  }
};

/* kartu .kc — judul/sub/badge harus teks tepercaya atau sudah di-esc() */
const kc = ({
  i = "zap",
  t = "",
  s = "",
  badge = "",
  actions = "",
  body = "",
  foot = "",
  cls = "",
  flush = false,
  id = ""
}) =>
  `<section class="card kc glass ${cls}"${id ? ` id="${id}"` : ""}><header class="kc-head"><span class="kc-ico">${ico(i)}</span><div class="kc-titles"><h3>${t}</h3>${s ? `<small>${s}</small>` : ""}</div>${badge ? `<span class="kc-badge">${badge}</span>` : ""}${actions ? `<div class="kc-actions">${actions}</div>` : ""}</header><div class="kc-body${flush ? " flush" : ""}">${body}</div>${foot ? `<footer class="kc-foot">${foot}</footer>` : ""}</section>`;

// angka naik (CountUp) — menyimpan nilai terakhir agar animasi berlanjut dari angka sebelumnya
function countTo(el, to, fmt = n => Math.round(n).toLocaleString("id-ID")) {
  if (!el) return;
  const from = +el._v || 0;
  el._v = to;
  const g = window.gsap;
  if (!g || LITE || document.documentElement.dataset.anim === "off" || from === to) {
    el.textContent = fmt(to);
    return;
  }
  const o = { v: from };
  g.to(o, {
    v: to,
    duration: 1.1,
    ease: "power3.out",
    overwrite: true,
    onUpdate: () => {
      el.textContent = fmt(o.v);
    },
    onComplete: () => {
      el.textContent = fmt(to);
    }
  });
}

// ANSI SGR -> <span> (teks di-escape terlebih dulu)
const ANSI_COL = {
  30: "#6b7280",
  31: "#ff5d6c",
  32: "#2fd27b",
  33: "#f5b73b",
  34: "#4f8cff",
  35: "#c084fc",
  36: "#22d3ee",
  37: "#e5e7eb",
  90: "#6b7280",
  91: "#ff7b87",
  92: "#58e19a",
  93: "#fbcf6b",
  94: "#7aa8ff",
  95: "#d8a8ff",
  96: "#67e8f9",
  97: "#fff"
};
function ansiToHtml(raw) {
  let out = "",
    open = false;
  for (const part of String(raw).split(/(\x1b\[[0-9;]*m)/)) {
    const m = /^\x1b\[([0-9;]*)m$/.exec(part);
    if (!m) {
      out += esc(part);
      continue;
    }
    if (open) {
      out += "</span>";
      open = false;
    }
    const codes = m[1].split(";").map(Number);
    let style = "";
    for (const c of codes) {
      if (ANSI_COL[c]) style += `color:${ANSI_COL[c]};`;
      else if (c === 1) style += "font-weight:700;";
      else if (c === 2) style += "opacity:.7;";
    }
    if (style) {
      out += `<span style="${style}">`;
      open = true;
    }
  }
  return out + (open ? "</span>" : "");
}

/* =====================================================================
   Mode "lite": jsdom (uji) atau reduced-motion → tanpa canvas/Lenis/animasi berat
   ===================================================================== */
const REDUCED = (() => {
  try {
    return matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
})();
const LITE = /jsdom/i.test(navigator.userAgent) || REDUCED;
const animOn = () =>
  !LITE && document.documentElement.dataset.anim !== "off" && Boolean(window.gsap);

const NAV = [
  {
    cap: "Ringkasan",
    items: [
      ["/", "Dashboard", "home", "#38e1c6"],
      ["/stats", "Stats", "activity", "#60a5fa"],
      ["/logs", "Live Log", "terminal", "#a78bfa"]
    ]
  },
  {
    cap: "Bot & Sesi",
    items: [
      ["/start", "Start & Pairing", "zap", "#f59e0b"],
      ["/jadibot", "Jadibot", "bot", "#f472b6"],
      ["/profile", "Profil & Privasi", "shield", "#4ade80"]
    ]
  },
  {
    cap: "Pesan & Media",
    items: [
      ["/vault", "Vault View Once", "eye", "#22d3ee"],
      ["/media", "Kompres Media", "image", "#34d399"]
    ]
  },
  {
    cap: "Plugin",
    items: [
      ["/commands", "Perintah", "command", "#34d399"],
      ["/features", "Fitur On/Off", "power", "#fb923c"]
    ]
  },
  {
    cap: "Data",
    items: [
      ["/groups", "Grup", "users", "#fb7185"],
      ["/users", "User", "user", "#fbbf24"]
    ]
  },
  {
    cap: "Tampilan Bot",
    items: [
      ["/appearance", "Tema & Menu", "palette", "#c084fc"],
      ["/events", "Event Grup", "users", "#22d3ee"]
    ]
  },
  { cap: "Sistem", items: [["/settings", "Pengaturan", "sliders", "#94a3b8"]] }
];
const DIAL = [
  ["/start", "Start & Pairing", "zap"],
  ["/logs", "Live Log", "terminal"],
  ["/jadibot", "Jadibot", "bot"],
  ["/groups", "Grup", "users"]
];
const curPath = () => {
  const p = location.pathname.replace(/\/$/, "") || "/";
  return p === "/pairing" ? "/start" : p;
};

/* ---------- bintang (canvas) ---------- */
function startStars() {
  if (LITE) return;
  const cv = document.createElement("canvas");
  cv.id = "stars";
  cv.setAttribute("aria-hidden", "true");
  document.body.prepend(cv);
  const ctx = cv.getContext("2d");
  if (!ctx) {
    cv.remove();
    return;
  }
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let W = 0,
    H = 0,
    stars = [],
    raf = 0,
    col = ["#38e1c6", "#f472b6"];
  const build = () => {
    W = innerWidth;
    H = innerHeight;
    cv.width = W * dpr;
    cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(W < 640 ? 26 : 46);
    stars = Array.from({ length: n }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.12,
      vy: -(0.05 + Math.random() * 0.2),
      r: 1 + Math.random() * 1.6,
      p: Math.random() * 6.28,
      a: 0.15 + Math.random() * 0.45,
      c: Math.random() < 0.7 ? 0 : 1
    }));
  };
  const tick = t => {
    raf = requestAnimationFrame(tick);
    if (
      document.hidden ||
      document.documentElement.dataset.particles === "off" ||
      document.documentElement.dataset.anim === "off"
    )
      return;
    ctx.clearRect(0, 0, W, H);
    for (const s of stars) {
      s.x += s.vx;
      s.y += s.vy;
      if (s.y < -6) {
        s.y = H + 6;
        s.x = Math.random() * W;
      }
      if (s.x < -6) s.x = W + 6;
      if (s.x > W + 6) s.x = -6;
      const tw = 0.55 + 0.45 * Math.sin(t / 900 + s.p);
      ctx.globalAlpha = s.a * tw;
      ctx.fillStyle = col[s.c];
      ctx.shadowColor = col[s.c];
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, 6.283);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
  };
  const colors = () => {
    const c = window.WB_THEME?.colors();
    if (c) col = [c.a2, c.a3];
  };
  colors();
  build();
  raf = requestAnimationFrame(tick);
  addEventListener("resize", build);
  addEventListener("wb:theme", colors);
}

/* ---------- gerak: Lenis + GSAP ScrollTrigger ---------- */
let lenis = null;
function shouldPrevent(node) {
  for (
    let el = node;
    el && el !== document.body && el !== document.documentElement;
    el = el.parentElement
  ) {
    if (el.hasAttribute && el.hasAttribute("data-lenis-prevent")) return true;
    const cs = getComputedStyle(el);
    if (/(auto|scroll)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 1) return true;
  }
  return false;
}
function inWindowScroll(el) {
  for (
    let p = el.parentElement;
    p && p !== document.body && p !== document.documentElement;
    p = p.parentElement
  ) {
    const cs = getComputedStyle(p);
    if (/(auto|scroll)/.test(cs.overflowY) && p.scrollHeight > p.clientHeight + 1) return false;
    if (cs.position === "fixed") return false;
  }
  return true;
}
function setSmooth(on) {
  if (!window.gsap || !window.Lenis || LITE) return;
  if (on && !lenis) {
    lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
      syncTouch: false,
      wheelMultiplier: 1,
      anchors: true,
      prevent: shouldPrevent
    });
    window.__lenis = lenis;
    document.documentElement.setAttribute("data-lenis", "on");
    lenis.on("scroll", ScrollTrigger.update);
    lenis._tick = t => lenis.raf(t * 1000);
    gsap.ticker.add(lenis._tick);
    gsap.ticker.lagSmoothing(0);
    new ResizeObserver(() => lenis && lenis.resize()).observe(document.body);
  } else if (!on && lenis) {
    gsap.ticker.remove(lenis._tick);
    lenis.destroy();
    lenis = null;
    delete window.__lenis;
    document.documentElement.removeAttribute("data-lenis");
  }
}
function initMotion() {
  if (LITE || !window.gsap) return;
  gsap.registerPlugin(ScrollTrigger);
  const cfg = window.WB_THEME.get();
  setSmooth(cfg.anim && cfg.smooth);

  // progres gulir (atas) + tombol ke atas
  const bar = document.createElement("div");
  bar.className = "mo-scroll-progress";
  document.body.appendChild(bar);
  gsap.to(bar, {
    scaleX: 1,
    ease: "none",
    scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 0.4 }
  });
  const top = document.createElement("button");
  top.className = "mo-totop";
  top.setAttribute("aria-label", "Ke atas");
  top.innerHTML = ico("chev");
  document.body.appendChild(top);
  top.onclick = () => (lenis ? lenis.scrollTo(0) : scrollTo({ top: 0, behavior: "smooth" }));
  ScrollTrigger.create({
    start: 600,
    end: "max",
    onToggle: s => top.classList.toggle("show", s.isActive)
  });

  // parallax blob
  [
    [".blob.b1", -160],
    [".blob.b2", 200],
    [".blob.b3", -100]
  ].forEach(([sel, y]) => {
    const el = $(sel);
    if (!el) return;
    gsap.fromTo(
      el,
      { translate: "0px 0px" },
      {
        translate: `0px ${y}px`,
        ease: "none",
        scrollTrigger: {
          trigger: document.body,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.8
        }
      }
    );
  });

  // kartu .kc masuk bertahap (ikon → judul → isi → footer)
  const seen = new WeakSet();
  const prep = card => {
    if (
      seen.has(card) ||
      card.closest("[data-no-fx]") ||
      !inWindowScroll(card) ||
      card.offsetParent === null
    )
      return;
    seen.add(card);
    if (document.documentElement.dataset.anim === "off") return;
    const head = card.querySelector(":scope > .kc-head"),
      icon = head && head.querySelector(".kc-ico");
    const titles = head ? [...head.querySelectorAll(".kc-titles > *")] : [],
      extras = head ? [...head.querySelectorAll(".kc-badge,.kc-actions")] : [];
    const body = card.querySelector(":scope > .kc-body"),
      kids = body ? [...body.children].slice(0, 14) : [],
      foot = card.querySelector(":scope > .kc-foot");
    const parts = [icon, ...titles, ...extras, ...kids, foot].filter(Boolean);
    if (!parts.length) return;
    gsap.set(parts, { opacity: 0, y: 26 });
    if (icon) gsap.set(icon, { scale: 0.4, rotate: -80 });
    const tl = gsap.timeline({
      paused: true,
      defaults: { ease: "power3.out", overwrite: "auto" },
      onComplete: () => gsap.set(parts, { clearProps: "opacity,transform,visibility" })
    });
    if (icon)
      tl.to(
        icon,
        { opacity: 1, y: 0, scale: 1, rotate: 0, duration: 0.55, ease: "back.out(2)" },
        0
      );
    if (titles.length) tl.to(titles, { opacity: 1, y: 0, duration: 0.5, stagger: 0.06 }, 0.06);
    if (extras.length) tl.to(extras, { opacity: 1, y: 0, duration: 0.45, stagger: 0.05 }, 0.14);
    if (kids.length) tl.to(kids, { opacity: 1, y: 0, duration: 0.6, stagger: 0.07 }, 0.16);
    if (foot) tl.to(foot, { opacity: 1, y: 0, duration: 0.5 }, ">-0.25");
    const play = () => {
      if (tl.progress() === 0 && !tl.isActive()) tl.play();
    };
    ScrollTrigger.create({ trigger: card, start: "top 94%", once: true, onEnter: play });
    setTimeout(play, 2600); // pengaman: konten tak pernah tersembunyi selamanya
  };
  let deb = 0;
  const scan = () => $$(".kc").forEach(prep);
  new MutationObserver(() => {
    clearTimeout(deb);
    deb = setTimeout(scan, 100);
  }).observe(document.body, { childList: true, subtree: true });
  scan();
  setTimeout(scan, 450);
  setTimeout(scan, 1200);

  // judul halaman: kata muncul bergantian
  $$(".ph h1").forEach(h => {
    if (h.dataset.split) return;
    h.dataset.split = "1";
    const words = h.textContent.trim().split(/\s+/);
    h.setAttribute("aria-label", h.textContent.trim());
    h.innerHTML = words.map(w => `<span class="w" aria-hidden="true">${esc(w)}</span>`).join(" ");
    gsap.from(h.querySelectorAll(".w"), {
      opacity: 0,
      y: "0.6em",
      filter: "blur(8px)",
      duration: 0.7,
      stagger: 0.07,
      ease: "power3.out",
      delay: 0.15,
      clearProps: "filter,transform,opacity"
    });
  });
  gsap.from(".ph .eyebrow, .ph p, .ph .ph-actions", {
    opacity: 0,
    y: 14,
    duration: 0.6,
    stagger: 0.08,
    ease: "power3.out",
    delay: 0.1,
    clearProps: "all"
  });
  gsap.from(".top-header-nav", {
    y: -70,
    opacity: 0,
    duration: 0.7,
    ease: "power3.out",
    clearProps: "all"
  });
  gsap.from(".floating-navbar", {
    y: 80,
    opacity: 0,
    duration: 0.7,
    ease: "power3.out",
    delay: 0.1,
    clearProps: "all"
  });

  // tombol magnetik + ripple
  document.addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse") return;
    const b = e.target.closest && e.target.closest(".btn.pri,.nav-center-action,.hd-primary");
    if (!b) return;
    const r = b.getBoundingClientRect();
    gsap.to(b, {
      x: (e.clientX - (r.left + r.width / 2)) * 0.18,
      y: (e.clientY - (r.top + r.height / 2)) * 0.18,
      duration: 0.3,
      ease: "power2.out",
      overwrite: "auto"
    });
    if (!b._ml) {
      b._ml = 1;
      b.addEventListener("pointerleave", () =>
        gsap.to(b, { x: 0, y: 0, duration: 0.6, ease: "elastic.out(1,.4)", overwrite: "auto" })
      );
    }
  });
  document.addEventListener("pointerdown", e => {
    const b = e.target.closest && e.target.closest(".btn,.chip,.seg button");
    if (!b || b.disabled) return;
    const r = b.getBoundingClientRect(),
      d = Math.max(r.width, r.height) * 1.6,
      s = document.createElement("span");
    s.className = "ripple";
    s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    if (getComputedStyle(b).position === "static") b.style.position = "relative";
    b.appendChild(s);
    gsap.to(s, {
      scale: 1,
      opacity: 0,
      duration: 0.7,
      ease: "power2.out",
      onComplete: () => s.remove()
    });
    gsap.set(s, { opacity: 0.5 });
  });

  // transisi halaman: keluar halus sebelum pindah
  document.addEventListener("click", e => {
    const a = e.target.closest && e.target.closest("a[href]");
    if (
      !a ||
      e.defaultPrevented ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      e.button !== 0 ||
      a.target ||
      a.hasAttribute("download")
    )
      return;
    const u = new URL(a.href, location.href);
    if (
      u.origin !== location.origin ||
      (u.pathname === location.pathname && u.search === location.search) ||
      !document.documentElement.dataset.anim ||
      document.documentElement.dataset.anim === "off"
    )
      return;
    e.preventDefault();
    routeBar(true);
    gsap.to(".app-main", {
      opacity: 0,
      y: -16,
      filter: "blur(6px)",
      duration: 0.28,
      ease: "power2.in"
    });
    setTimeout(() => {
      location.href = u.href;
    }, 260);
  });
  addEventListener("pageshow", e => {
    if (e.persisted) {
      gsap.set(".app-main", { clearProps: "all" });
      routeBar(false);
    }
  });
}
function routeBar(go) {
  const f = $(".route-bar-fill");
  if (!f || !window.gsap) return;
  if (go) gsap.to(f, { scaleX: 0.85, duration: 1.2, ease: "power2.out" });
  else gsap.to(f, { scaleX: 0, duration: 0.2 });
}

/* ---------- splash (hanya kunjungan pertama per sesi tab) ---------- */
function bootSplash() {
  const root = document.documentElement,
    boot = $("#boot");
  if (!boot || !root.classList.contains("is-loading")) {
    boot && boot.remove();
    return Promise.resolve();
  }
  try {
    sessionStorage.setItem("wb_booted", "1");
  } catch {}
  const fill = $("#bootFill"),
    pct = $("#bootPct"),
    lbl = $("#bootLbl");
  return new Promise(resolve => {
    let p = 6;
    const start = Date.now();
    const labels = ["Memuat aset…", "Memuat font & tema…", "Menyiapkan antarmuka…", "Siap"];
    const set = v => {
      p = v;
      if (fill) fill.style.width = `${Math.round(p)}%`;
      if (pct) pct.textContent = `${Math.round(p)}%`;
      if (lbl) lbl.textContent = labels[p >= 100 ? 3 : p < 40 ? 0 : p < 70 ? 1 : 2];
    };
    set(6);
    const id = setInterval(() => set(p + (90 - p) * 0.1), 110);
    const done = () => {
      clearInterval(id);
      set(100);
      setTimeout(() => {
        const fin = () => {
          root.classList.remove("is-loading");
          boot.remove();
          resolve();
        };
        if (window.gsap)
          gsap.to(boot, {
            opacity: 0,
            scale: 1.03,
            duration: 0.5,
            ease: "power2.out",
            onComplete: fin
          });
        else fin();
      }, 260);
    };
    const ready = new Promise(r =>
      document.readyState === "complete" ? r() : addEventListener("load", r, { once: true })
    );
    Promise.all([
      ready,
      document.fonts?.ready?.catch(() => {}),
      new Promise(r => setTimeout(r, 800))
    ]).then(done);
    setTimeout(done, 6000);
  });
}

/* ---------- shell (header, sidebar, bottom nav, ⌘K, tema) ---------- */
let sbOpen = false,
  searchCmds = null;
function brandHtml(name) {
  return `<a href="/" class="wd-brand" aria-label="${esc(name)} — Beranda"><span class="wd-icon"><svg viewBox="0 0 48 48" width="100%" height="100%"><defs><linearGradient id="wbG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="var(--a2)"/><stop offset="55%" stop-color="var(--a1)"/><stop offset="100%" stop-color="var(--a3)"/></linearGradient><linearGradient id="wbS" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#fff" stop-opacity="0"/><stop offset="50%" stop-color="#fff" stop-opacity=".55"/><stop offset="100%" stop-color="#fff" stop-opacity="0"/></linearGradient><clipPath id="wbC"><rect x="5" y="5" width="38" height="38" rx="9"/></clipPath></defs><rect class="wd-tile" x="5" y="5" width="38" height="38" rx="9" fill="url(#wbG)"/><g clip-path="url(#wbC)"><rect class="wd-sheen" x="-30" y="0" width="24" height="48" fill="url(#wbS)" transform="skewX(-20)"/></g><rect class="wd-ring" x="3" y="3" width="42" height="42" rx="11" fill="none" stroke="url(#wbG)" stroke-width="1.5" stroke-linecap="round" pathLength="100" stroke-dasharray="26 74"/><g fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M24 14v-3"/><rect x="14" y="14" width="20" height="16" rx="5"/><path d="M19.5 22v1.6M28.5 22v1.6"/><path d="M12 22v3M36 22v3"/></g><circle class="wd-dot" cx="38" cy="10" r="2.4" fill="#fff"/></svg></span><span class="wd-word" id="brand">${esc(name)}</span></a>`;
}

function crumbOf(path) {
  for (const g of NAV) {
    const it = g.items.find(x => x[0] === path);
    if (it) return `<small>${esc(g.cap)} ›</small>${esc(it[1])}`;
  }
  return "";
}

function buildShell(main) {
  const name = "Bot Dashboard";
  const bgs = document.createElement("div");
  bgs.innerHTML = `<div class="bg-aurora" aria-hidden="true"></div><div class="bg-grid" aria-hidden="true"></div><div class="blobs" aria-hidden="true"><div class="blob b1"></div><div class="blob b2"></div><div class="blob b3"></div></div>`;
  document.body.prepend(...bgs.children);
  startStars();

  const here = curPath();
  const header = document.createElement("header");
  header.className = "top-header-wrap";
  header.innerHTML = `<nav class="top-header-nav" aria-label="Navigasi utama"><div class="hd-side"><button class="hd-btn hd-menu" id="menuBtn" aria-label="Buka menu" aria-expanded="false" title="Menu">${ico("menu")}</button>${brandHtml(name)}<span class="hd-crumb">${crumbOf(here)}</span></div>
    <button class="hd-search" id="searchBtn" aria-label="Cari" title="Cari (Ctrl/⌘ + K)">${ico("search")}<span class="hd-search-text">Cari halaman, perintah…</span><kbd class="hd-kbd">⌘K</kbd></button>
    <div class="hd-side hd-tools"><span class="hd-status" id="hdStatus"><i class="dot" id="dot"></i><span id="hdTxt">…</span></span><button class="hd-btn hd-primary" id="logoutTop" aria-label="Keluar" title="Keluar">${ico("logout")}</button></div></nav>`;

  const sb = document.createElement("div");
  sb.innerHTML = `<div class="sb-backdrop" id="sbBd"></div><aside class="side sb-panel" id="sb" role="dialog" aria-modal="true" aria-label="Menu navigasi"><span class="sb-glow g1"></span><span class="sb-glow g2"></span>
    <div class="sb-head">${brandHtml(name).replace('id="brand"', 'id="brand2"')}<button class="sb-x" id="sbX" aria-label="Tutup menu">${ico("x")}</button></div>
    <button class="sb-search" id="sbSearch">${ico("search")}<span>Cari…</span><kbd>Ctrl K</kbd></button>
    <nav class="sb-nav" data-lenis-prevent>${NAV.map(g => `<div class="sb-group"><div class="sb-cap">${g.cap}</div>${g.items.map(([h, t, i, c]) => `<div class="sb-it"><a class="sb-item${here === h ? " active" : ""}" href="${h}" style="--tile:${c}"><span class="sb-ico">${ico(i)}</span><span>${t}</span></a></div>`).join("")}</div>`).join("")}</nav>
    <div class="sb-foot"><button id="sbTheme">${ico("palette")}Tema</button><button class="dng" id="sbOut">${ico("logout")}Keluar</button></div></aside>`;

  const tabs = [
    ["/", "Beranda", "home"],
    ["/stats", "Stats", "activity"],
    null,
    ["/commands", "Perintah", "command"],
    ["/settings", "Setelan", "sliders"]
  ];
  const dock = document.createElement("div");
  dock.className = "floating-navbar-wrap";
  dock.innerHTML = `<div class="dial-scrim" id="dialScrim"></div><nav class="floating-navbar" aria-label="Navigasi bawah">${tabs.map(t => (t ? `<a class="nav-tab${here === t[0] ? " active" : ""}" href="${t[0]}" aria-label="${t[1]}">${ico(t[2])}<span class="nav-lbl">${t[1]}</span></a>` : `<div class="dial-slot"><div class="dial-menu" id="dialMenu">${DIAL.map(([h, l, i]) => `<a href="${h}"><span class="ico">${ico(i)}</span>${l}</a>`).join("")}</div><button class="nav-center-action" id="dialBtn" aria-label="Menu cepat" aria-expanded="false">${ico("zap")}</button></div>`)).join("")}</nav>`;

  const search = document.createElement("div");
  search.className = "modal-bd";
  search.id = "searchBd";
  search.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="Pencarian"><div class="mi">${ico("search")}<input id="sq" placeholder="Cari halaman atau perintah bot…" autocomplete="off"><button class="hd-btn" id="sqX" aria-label="Tutup" style="width:34px;height:34px;border-radius:12px">${ico("x")}</button></div><div class="ml" id="sl" data-lenis-prevent></div></div>`;

  const pop = document.createElement("div");
  pop.className = "theme-pop";
  pop.id = "themePop";
  pop.innerHTML = `<h4>Tema</h4><div class="swatches" id="swatches"></div><h4>Efek</h4>${[
    ["anim", "Animasi"],
    ["smooth", "Gulir halus (Lenis)"],
    ["particles", "Partikel bintang"],
    ["blobs", "Blob aurora"]
  ]
    .map(
      ([k, l]) =>
        `<div class="setrow" style="padding:8px 0"><span class="small">${l}</span><label class="sw"><input type="checkbox" data-k="${k}"><span></span></label></div>`
    )
    .join("")}`;
  const fab = document.createElement("button");
  fab.className = "fab";
  fab.id = "themeFab";
  fab.setAttribute("aria-label", "Tema");
  fab.innerHTML = ico("palette");

  const foot = document.createElement("div");
  foot.className = "wrap footer-wrap";
  foot.innerHTML = `<div class="site-foot"><span id="ftL">Bot Dashboard</span><span>Dashboard zapo-js</span></div>`;

  const skip = document.createElement("a");
  skip.href = "#konten";
  skip.className = "skip-link";
  skip.textContent = "Lewati ke konten";
  const bar = document.createElement("div");
  bar.className = "route-bar";
  bar.innerHTML = '<div class="route-bar-fill"></div>';

  main.id = "konten";
  main.classList.add("wrap", "app-main");
  main.tabIndex = -1;
  main.after(foot);
  document.body.append(skip, bar, header, ...sb.children, dock, search, pop);
  header.querySelector(".hd-tools").prepend(fab); // di header agar tidak menutupi isi halaman

  /* sidebar */
  const panel = $("#sb"),
    bd = $("#sbBd");
  const openSb = o => {
    if (o === sbOpen) return;
    sbOpen = o;
    $("#menuBtn").setAttribute("aria-expanded", String(o));
    document.documentElement.toggleAttribute("data-overlay", o);
    const g = animOn();
    if (o) {
      panel.style.visibility = "visible";
      bd.style.pointerEvents = "auto";
      lenis && lenis.stop();
      if (g) {
        gsap.to(bd, { opacity: 1, duration: 0.3 });
        gsap.fromTo(panel, { xPercent: -105 }, { xPercent: 0, duration: 0.6, ease: "expo.out" });
        gsap.from(".sb-it, .sb-head, .sb-search, .sb-foot", {
          x: -26,
          opacity: 0,
          duration: 0.5,
          stagger: 0.04,
          delay: 0.12,
          ease: "power3.out",
          clearProps: "all"
        });
      } else {
        bd.style.opacity = 1;
        panel.style.transform = "none";
      }
      document.body.style.overflow = "hidden";
    } else {
      bd.style.pointerEvents = "none";
      lenis && lenis.start();
      document.body.style.overflow = "";
      const fin = () => {
        panel.style.visibility = "hidden";
      };
      if (g) {
        gsap.to(bd, { opacity: 0, duration: 0.25 });
        gsap.to(panel, { xPercent: -105, duration: 0.4, ease: "power3.in", onComplete: fin });
      } else {
        bd.style.opacity = 0;
        panel.style.transform = "";
        fin();
      }
    }
  };
  $("#menuBtn").onclick = () => openSb(true);
  $("#sbX").onclick = () => openSb(false);
  bd.onclick = () => openSb(false);
  panel.addEventListener("click", e => {
    if (e.target.closest("a")) openSb(false);
  });

  /* dial ⚡ */
  const dm = $("#dialMenu"),
    db = $("#dialBtn"),
    ds = $("#dialScrim");
  let dOpen = false;
  const setDial = o => {
    dOpen = o;
    db.classList.toggle("open", o);
    db.setAttribute("aria-expanded", String(o));
    ds.style.display = o ? "block" : "none";
    if (animOn()) {
      if (o) {
        dm.style.display = "flex";
        gsap.fromTo(
          dm.children,
          { y: 22, opacity: 0, scale: 0.8 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.45,
            stagger: { each: 0.05, from: "end" },
            ease: "back.out(1.7)"
          }
        );
      } else
        gsap.to(dm.children, {
          y: 14,
          opacity: 0,
          duration: 0.2,
          stagger: 0.02,
          onComplete: () => {
            dm.style.display = "none";
          }
        });
    } else dm.style.display = o ? "flex" : "none";
  };
  db.onclick = () => setDial(!dOpen);
  ds.onclick = () => setDial(false);

  /* pencarian */
  const sbd = $("#searchBd"),
    sq = $("#sq"),
    sl = $("#sl");
  let sel = 0,
    rows = [];
  const pages = NAV.flatMap(g => g.items).map(([h, t, i]) => ({
    tag: "Halaman",
    title: t,
    sub: h,
    go: h,
    i
  }));
  const actions = [
    {
      tag: "Aksi",
      title: "Reconnect bot",
      sub: "hubungkan ulang",
      fn: () =>
        run(
          () => api("/api/session/reconnect", { method: "POST", body: {} }),
          "Menghubungkan ulang…"
        )
    },
    { tag: "Aksi", title: "Buka pengaturan tema", sub: "tema & efek", fn: () => toggleTheme(true) },
    { tag: "Aksi", title: "Keluar", sub: "logout dashboard", fn: logout }
  ];
  const renderSearch = () => {
    const q = sq.value.trim().toLowerCase();
    const cmds = (searchCmds || [])
      .filter(c => q && `${c.name} ${c.aliases.join(" ")} ${c.category}`.toLowerCase().includes(q))
      .slice(0, 25)
      .map(c => ({
        tag: "Perintah",
        title: c.name,
        sub: c.category,
        go: `/commands?q=${encodeURIComponent(c.name)}`
      }));
    rows = [
      ...[...pages, ...actions].filter(r => !q || `${r.title} ${r.sub}`.toLowerCase().includes(q)),
      ...cmds
    ];
    sel = Math.min(sel, Math.max(rows.length - 1, 0));
    sl.innerHTML = rows.length
      ? rows
          .map(
            (r, i) =>
              `<div class="mr${i === sel ? " sel" : ""}" data-i="${i}" role="button" tabindex="0"><span class="tag">${esc(r.tag)}</span><b>${esc(r.title)}</b><small>${esc(r.sub)}</small></div>`
          )
          .join("")
      : `<div class="empty">Tidak ada hasil untuk “${esc(sq.value)}”.</div>`;
  };
  const pick = i => {
    const r = rows[i];
    if (!r) return;
    closeSearch();
    if (r.go) location.href = r.go;
    else r.fn();
  };
  const openSearch = () => {
    sbd.style.display = "flex";
    sq.value = "";
    sel = 0;
    renderSearch();
    setTimeout(() => sq.focus(), 30);
    document.documentElement.toggleAttribute("data-overlay", true);
    lenis && lenis.stop();
    if (animOn())
      gsap.fromTo(
        ".modal",
        { y: -24, scale: 0.95, opacity: 0 },
        { y: 0, scale: 1, opacity: 1, duration: 0.4, ease: "back.out(1.5)" }
      );
    if (!searchCmds) {
      searchCmds = [];
      api("/api/commands")
        .then(d => {
          searchCmds = d.commands;
          renderSearch();
        })
        .catch(() => {});
    }
  };
  const closeSearch = () => {
    sbd.style.display = "none";
    document.documentElement.toggleAttribute("data-overlay", sbOpen);
    !sbOpen && lenis && lenis.start();
  };
  $("#searchBtn").onclick = openSearch;
  $("#sbSearch").onclick = () => {
    openSb(false);
    openSearch();
  };
  $("#sqX").onclick = closeSearch;
  sbd.onclick = e => {
    if (e.target === sbd) closeSearch();
  };
  sq.oninput = () => {
    sel = 0;
    renderSearch();
  };
  sl.onclick = e => {
    const r = e.target.closest(".mr");
    if (r) pick(+r.dataset.i);
  };
  sq.onkeydown = e => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      sel = Math.min(sel + 1, rows.length - 1);
      renderSearch();
      sl.querySelector(".sel")?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      sel = Math.max(sel - 1, 0);
      renderSearch();
      sl.querySelector(".sel")?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter") pick(sel);
  };
  addEventListener("keydown", e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      openSearch();
    } else if (e.key === "Escape") {
      closeSearch();
      openSb(false);
      dOpen && setDial(false);
      toggleTheme(false);
    }
  });

  /* tema */
  const sw = $("#swatches"),
    P = window.WB_THEME.PRESETS;
  sw.innerHTML = P.map(
    p =>
      `<button class="swatch" data-id="${p[0]}" title="${esc(p[1])}" aria-label="${esc(p[1])}" style="background:linear-gradient(135deg,${p[2]},${p[3]} 55%,${p[4]})"></button>`
  ).join("");
  const syncTheme = () => {
    const c = window.WB_THEME.get();
    $$(".swatch", sw).forEach(s => s.classList.toggle("on", s.dataset.id === c.theme));
    $$("[data-k]", pop).forEach(i => {
      i.checked = !!c[i.dataset.k];
    });
  };
  sw.onclick = e => {
    const b = e.target.closest(".swatch");
    if (b) {
      window.WB_THEME.set({ theme: b.dataset.id });
      syncTheme();
    }
  };
  pop.onchange = e => {
    const k = e.target.dataset.k;
    if (!k) return;
    window.WB_THEME.set({ [k]: e.target.checked });
    if (k === "anim" || k === "smooth") {
      const c = window.WB_THEME.get();
      setSmooth(c.anim && c.smooth);
    }
    syncTheme();
  };
  let tOpen = false;
  function toggleTheme(o) {
    o = o === undefined ? !tOpen : o;
    if (o === tOpen) return;
    tOpen = o;
    syncTheme();
    pop.style.display = o ? "block" : "none";
    if (o && animOn())
      gsap.fromTo(
        pop,
        { y: 20, opacity: 0, scale: 0.94 },
        { y: 0, opacity: 1, scale: 1, duration: 0.4, ease: "back.out(1.6)" }
      );
  }
  fab.onclick = () => toggleTheme();
  $("#sbTheme").onclick = () => {
    openSb(false);
    toggleTheme(true);
  };
  document.addEventListener("pointerdown", e => {
    if (tOpen && !e.target.closest("#themePop,#themeFab,#sbTheme")) toggleTheme(false);
  });
  syncTheme();

  async function logout() {
    await api("/api/logout", { method: "POST" }).catch(() => {});
    location.href = "/login?manual=1";
  }
  $("#logoutTop").onclick = logout;
  $("#sbOut").onclick = logout;
  window.addEventListener("wb:theme", syncTheme);

  /* status koneksi di header */
  const refreshStatus = () =>
    api("/api/status")
      .then(s => {
        const nm = s.bot.name || "Bot";
        $("#brand").textContent = nm;
        $("#brand2").textContent = nm;
        $("#ftL").textContent = `${nm}${s.bot.version ? " v" + s.bot.version : ""}`;
        document.title = document.title.replace(/— .*$/, `— ${nm}`);
        const st = s.connection.status,
          on = st === "open";
        $("#dot").className = `dot ${on ? "on" : st === "close" ? "off" : "wait"}`;
        $("#hdTxt").textContent = on
          ? "Online"
          : s.registered === false
            ? "Belum login"
            : st === "close"
              ? "Terputus"
              : "Menghubungkan";
      })
      .catch(() => {});
  refreshStatus();
  setInterval(refreshStatus, 6000);
}

// Pill kode pairing global: muncul di semua halaman selama login butuh pairing code — salin 1 klik (tanpa buka log/konsol).
function pairPill() {
  if (location.pathname === "/start" || !$("main.app")) return;
  let box = $("#pairPill");
  const hide = () => {
    if (box) box.hidden = true;
  };
  const tick = async () => {
    try {
      const s = await api("/api/session");
      const code = s.pairing?.code;
      if (s.registered || !code || (s.pairing.codeAgeSec ?? 0) > 170) return hide();
      if (!box) {
        box = document.createElement("div");
        box.id = "pairPill";
        box.className = "pair-pill";
        box.innerHTML =
          '<span class="pp-l">Kode pairing</span><b id="ppCode"></b><button class="btn sm pri" id="ppCopy" type="button">Salin</button><a class="btn sm" href="/start">Buka</a>';
        document.body.appendChild(box);
        $("#ppCopy").onclick = () => {
          const c = $("#ppCode").textContent;
          navigator.clipboard
            ?.writeText(c)
            .then(() => toast("Kode disalin: " + c, "ok"))
            .catch(() => toast("Salin manual: " + c));
        };
      }
      $("#ppCode").textContent = code;
      box.hidden = false;
    } catch {
      hide();
    }
  };
  tick();
  setInterval(tick, 4000);
}

function layout() {
  if (window.__wbInit) return;
  window.__wbInit = true;
  hydrateIcons();
  const main = $("main.app");
  if (!main) {
    initAuth();
    return;
  }
  buildShell(main);
  pairPill();
  bootSplash().then(() => initMotion());
  if (LITE) $("#boot")?.remove();
}

// halaman login: latar + gerak ringan
function initAuth() {
  startStars();
  const bgs = document.createElement("div");
  bgs.innerHTML = `<div class="bg-aurora" aria-hidden="true"></div><div class="bg-grid" aria-hidden="true"></div><div class="blobs" aria-hidden="true"><div class="blob b1"></div><div class="blob b2"></div><div class="blob b3"></div></div>`;
  document.body.prepend(...bgs.children);
  const go = () => {
    if (!animOn()) return;
    gsap.from(".auth-card > *", {
      opacity: 0,
      y: 22,
      duration: 0.7,
      stagger: 0.07,
      ease: "power3.out",
      clearProps: "all"
    });
    gsap.from(".as-cube", {
      scale: 0,
      opacity: 0,
      duration: 0.8,
      stagger: 0.08,
      ease: "back.out(1.8)",
      delay: 0.2
    });
  };
  bootSplash().then(go);
  if (LITE) $("#boot")?.remove();
}

// Mulai segera bila DOM siap; jika tidak, tunggu DOMContentLoaded (uji dispatch manual → dijaga __wbInit).
if (document.readyState !== "loading") layout();
document.addEventListener("DOMContentLoaded", layout);

/* ---------- kemudahan pakai (semua halaman dashboard) ---------- */
{
  const FOLD = ["/appearance", "/events", "/settings", "/profile", "/features", "/media", "/vault"];
  const opened = new Map(); // judul kartu → terbuka?
  const mobile = matchMedia("(max-width: 700px)");

  // Tabel: beri label kolom di tiap sel supaya di HP tampil sebagai kartu.
  const tables = () => {
    for (const t of document.querySelectorAll(".tw table")) {
      const head = [...t.querySelectorAll("thead th")].map(th => th.textContent.trim());
      if (!head.length) continue;
      t.classList.add("rtab");
      for (const tr of t.querySelectorAll("tbody tr"))
        [...tr.children].forEach((td, i) => {
          if (td.colSpan === 1 && td.dataset.label !== (head[i] ?? "")) td.dataset.label = head[i] ?? "";
        });
    }
  };
  // Input tanpa label: pakai placeholder / pilihan pertama sebagai nama.
  const labels = () => {
    for (const el of document.querySelectorAll("input, select, textarea")) {
      if (el.type === "hidden" || el.labels?.length || el.getAttribute("aria-label")) continue;
      const name = el.placeholder || el.title || el.options?.[0]?.textContent || el.name || el.id;
      if (name) el.setAttribute("aria-label", name.trim());
    }
  };
  // Halaman panjang: kartu bisa dilipat; di HP hanya kartu pertama yang terbuka.
  const fold = () => {
    if (!FOLD.includes(location.pathname)) return;
    const cards = [...document.querySelectorAll("main .card.kc")];
    if (cards.length < 3) return;
    cards.forEach((card, i) => {
      const head = card.querySelector(":scope > .kc-head");
      const title = head?.querySelector("h3")?.textContent;
      if (!title) return;
      const open = opened.get(title) ?? (!mobile.matches || i === 0);
      card.classList.toggle("folded", !open);
      head.setAttribute("aria-expanded", String(open));
      if (head.dataset.fold) return;
      head.dataset.fold = "1";
      head.tabIndex = 0;
      head.setAttribute("role", "button");
      const flip = e => {
        if (e.target.closest("button, a, input, select, label")) return;
        const now = card.classList.contains("folded");
        opened.set(title, now);
        card.classList.toggle("folded", !now);
        head.setAttribute("aria-expanded", String(now));
      };
      head.addEventListener("click", flip);
      head.addEventListener("keydown", e => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          flip(e);
        }
      });
    });
  };
  let queued = false;
  const enhance = () => {
    queued = false;
    tables();
    labels();
    fold();
  };
  new MutationObserver(() => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(enhance);
  }).observe(document.body, { childList: true, subtree: true });
  enhance();
}
