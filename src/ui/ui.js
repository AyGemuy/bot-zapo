// Konsol modern: panel status startup yang di-render ulang (clear) tiap langkah selesai, lalu log berformat rapi.
// Hanya aktif di terminal interaktif (TTY); di pm2/docker/pipe tetap berupa baris log biasa (tanpa clear).
import { createRequire } from "node:module";
import os from "node:os";

import { app } from "@/core/state.js";

import * as cards from "@/ui/cards.js";
import * as consoleTheme from "@/ui/console.js";

const STEPS = [
  ["init", "Init"],
  ["db", "Database"],
  ["plugin", "Plugin"],
  ["web", "Dashboard"],
  ["session", "Sesi"],
  ["pair", "Pairing"],
  ["conn", "Koneksi"]
];
const T0 = Date.now();
const state = Object.fromEntries(STEPS.map(([k]) => [k, { s: "wait", t: "", pct: 0, since: 0 }]));
state.init = { s: "run", t: "membaca konfigurasi & lingkungan", pct: 0, since: T0 };
let code = "",
  done = false,
  recent = [],
  version = "",
  info = {};
function canClear() {
  return process.stdout.isTTY && process.env.LOG_CLEAR !== "0" && !done;
}
let rawWrite = null;
function out(s) {
  return (rawWrite || process.stdout.write.bind(process.stdout))(s + "\n");
}
try {
  version = createRequire(import.meta.url)("zapo-js/package.json").version;
} catch {}
let frame = 0;

// Font blok 5×5 untuk banner (A–Z, 0–9, "-"). Teks banner berasal dari config.log.banner.text, bukan logo yang ditanam.
const FONT = {
  A: [" ███ ", "█   █", "█████", "█   █", "█   █"],
  B: ["████ ", "█   █", "████ ", "█   █", "████ "],
  C: [" ████", "█    ", "█    ", "█    ", " ████"],
  D: ["████ ", "█   █", "█   █", "█   █", "████ "],
  E: ["█████", "█    ", "████ ", "█    ", "█████"],
  F: ["█████", "█    ", "████ ", "█    ", "█    "],
  G: [" ████", "█    ", "█  ██", "█   █", " ███ "],
  H: ["█   █", "█   █", "█████", "█   █", "█   █"],
  I: ["█████", "  █  ", "  █  ", "  █  ", "█████"],
  J: ["  ███", "   █ ", "   █ ", "█  █ ", " ██  "],
  K: ["█   █", "█  █ ", "███  ", "█  █ ", "█   █"],
  L: ["█    ", "█    ", "█    ", "█    ", "█████"],
  M: ["█   █", "██ ██", "█ █ █", "█   █", "█   █"],
  N: ["█   █", "██  █", "█ █ █", "█  ██", "█   █"],
  O: [" ███ ", "█   █", "█   █", "█   █", " ███ "],
  P: ["████ ", "█   █", "████ ", "█    ", "█    "],
  Q: [" ███ ", "█   █", "█ █ █", "█  █ ", " ██ █"],
  R: ["████ ", "█   █", "████ ", "█  █ ", "█   █"],
  S: [" ████", "█    ", " ███ ", "    █", "████ "],
  T: ["█████", "  █  ", "  █  ", "  █  ", "  █  "],
  U: ["█   █", "█   █", "█   █", "█   █", " ███ "],
  V: ["█   █", "█   █", "█   █", " █ █ ", "  █  "],
  W: ["█   █", "█   █", "█ █ █", "██ ██", "█   █"],
  X: ["█   █", " █ █ ", "  █  ", " █ █ ", "█   █"],
  Y: ["█   █", " █ █ ", "  █  ", "  █  ", "  █  "],
  Z: ["█████", "   █ ", "  █  ", " █   ", "█████"],
  0: [" ███ ", "█  ██", "█ █ █", "██  █", " ███ "],
  1: ["  █  ", " ██  ", "  █  ", "  █  ", "█████"],
  2: [" ███ ", "█   █", "  ██ ", " █   ", "█████"],
  3: ["████ ", "    █", " ███ ", "    █", "████ "],
  4: ["█  █ ", "█  █ ", "█████", "   █ ", "   █ "],
  5: ["█████", "█    ", "████ ", "    █", "████ "],
  6: [" ███ ", "█    ", "████ ", "█   █", " ███ "],
  7: ["█████", "   █ ", "  █  ", " █   ", " █   "],
  8: [" ███ ", "█   █", " ███ ", "█   █", " ███ "],
  9: [" ███ ", "█   █", " ████", "    █", " ███ "],
  "-": ["     ", "     ", "█████", "     ", "     "],
  " ": ["   ", "   ", "   ", "   ", "   "]
};
/** Pengaturan banner dari config.log.banner (env LOG_BANNER=0 mematikan). */
function bannerCfg() {
  const c = app.config?.log?.banner ?? {};
  return {
    enabled: c.enabled !== false && process.env.LOG_BANNER !== "0",
    style: c.style === "line" ? "line" : "block",
    info: c.info !== false,
    text: String(c.text || info.name || process.env.BOT_NAME || "WUDYSOFT")
      .trim()
      .toUpperCase()
  };
}
/** Banner selamat datang: dibentuk dari config.log.banner (huruf blok bergradien atau satu baris); "" bila dimatikan. */
function banner(sub = "") {
  const cfg = bannerCfg();
  if (!cfg.enabled) return "";
  const W = cards.termWidth(30, 110);
  const fields = [
    `${consoleTheme.bold("zapo-js")} ${version || ""}`,
    `Node ${process.versions.node}`,
    `${os.platform()}/${os.arch()}`,
    `pid ${process.pid}`
  ];
  const subWide = fields.join(` ${consoleTheme.dim("·")} `);
  const subline = !cfg.info
    ? ""
    : vlenSafe(subWide) <= W - 2
      ? `  ${subWide}`
      : fields.map(f => "  " + f).join("\n");
  const glyphs = [...cfg.text].filter(ch => FONT[ch]);
  const rows = Array.from({ length: 5 }, (_, r) => glyphs.map(ch => FONT[ch][r]).join(" "));
  const blockW = rows[0].length + 2;
  if (cfg.style === "line" || !glyphs.length || blockW > W - 2 || !consoleTheme.colorOn())
    return [
      `${consoleTheme.fg("magenta", "◆", true)} ${consoleTheme.bold(cfg.text)}  ${sub}`,
      subline
    ]
      .filter(Boolean)
      .join("\n");
  return [
    ...rows.map(r => "  " + consoleTheme.gradient(r)),
    "",
    subline,
    ...(sub ? cards.wrapWords(cards.strip(sub), W - 4).map(l => `  ${l}`) : [])
  ]
    .filter((l, i, a) => l !== "" || i < a.length - 1)
    .join("\n");
}
function vlenSafe(s) {
  return [...cards.strip(s)].length;
}

function ICON(st, th) {
  return st.s === "run"
    ? consoleTheme.fg("cyan", th.spin[frame % th.spin.length], true)
    : st.s === "ok"
      ? consoleTheme.fg("green", "✔", true)
      : st.s === "warn"
        ? consoleTheme.fg("yellow", "▲", true)
        : st.s === "err"
          ? consoleTheme.fg("red", "✖", true)
          : consoleTheme.fg("gray", "○");
}
function pctOf(st) {
  if (st.s === "ok" || st.s === "warn") return 100;
  if (st.s === "err") return st.pct || 100;
  if (st.s === "wait") return 0;
  if (st.pct > 0) return Math.min(99, Math.round(st.pct));
  return Math.min(92, Math.round((1 - Math.exp(-(Date.now() - (st.since || T0)) / 5000)) * 100)); // perkiraan saat tak ada progres nyata
}
function bar(pct, width, th, s) {
  const [full, empty] = th.bar,
    n = Math.round((width * pct) / 100);
  const col = s === "err" ? "red" : s === "warn" ? "yellow" : s === "ok" ? "green" : "cyan";
  return consoleTheme.fg(col, full.repeat(n)) + consoleTheme.fg("gray", empty.repeat(width - n));
}
function render(frameOnly = false) {
  if (!canClear()) return;
  const th = consoleTheme.getConsoleTheme(),
    W = cards.termWidth(40, 100),
    narrow = W < 62,
    bw = Math.max(8, Math.min(26, W - 52));
  const bn = banner();
  const L = bn ? [bn, ""] : [];
  const el = ((Date.now() - T0) / 1e3).toFixed(1);
  for (const [k, label] of STEPS) {
    const st = state[k];
    if (st.s === "wait" && !st.t) continue;
    const p = pctOf(st);
    const left = `  ${ICON(st, th)}  ${st.s === "wait" ? consoleTheme.dim(label.padEnd(10)) : consoleTheme.bold(label.padEnd(10))}`;
    const pc = `${String(p).padStart(3)}%`;
    const room = Math.max(10, W - (narrow ? 20 : 20 + bw + 6));
    const [d0, ...dRest] = cards.wrapWords(String(st.t ?? ""), room); // detail panjang dibungkus, tidak dipotong
    function paintD(d) {
      return st.s === "err" ? consoleTheme.fg("red", d) : consoleTheme.dim(d);
    }
    L.push(
      narrow
        ? `${left} ${consoleTheme.fg("gray", pc)}  ${paintD(d0)}`
        : `${left} ${bar(p, bw, th, st.s)} ${consoleTheme.fg(st.s === "ok" ? "green" : st.s === "err" ? "red" : "white", pc)}  ${paintD(d0)}`
    );
    const ind = " ".repeat(narrow ? 20 : 20 + bw + 6);
    for (const d of dRest) L.push(ind + paintD(d));
  }
  if (code)
    L.push(
      "",
      `  ${consoleTheme.chip("yellow", "PAIRING CODE")}  ${consoleTheme.fg("green", code, true)}`,
      consoleTheme.dim("  WhatsApp → Perangkat tertaut → Tautkan dengan nomor telepon")
    );
  if (recent.length)
    L.push(
      "",
      ...recent.flatMap(r =>
        cards.wrapWords(r, W - 4).map((l, i) => `  ${consoleTheme.fg("yellow", i ? "  " + l : l)}`)
      )
    );
  L.push("", consoleTheme.dim(`  ${el}s · tema ${th.name} · Ctrl+C untuk keluar`));
  if (frameOnly) {
    process.stdout.write(
      "\x1b[H" +
        L.join("\n")
          .split("\n")
          .map(l => l + "\x1b[K")
          .join("\n") +
        "\n"
    );
    return;
  }
  process.stdout.write("\x1b[2J\x1b[3J\x1b[H"); // bersihkan layar + scrollback setiap langkah
  out(L.join("\n"));
}
if (process.stdout.isTTY)
  process.stdout.on("resize", () => {
    try {
      render();
    } catch {}
  }); // panel mengikuti ukuran terminal
// Animasi: spinner + persen perkiraan, menimpa panel di tempat (tanpa kedip) selama ada langkah "run".
setInterval(() => {
  if (!canClear() || !Object.values(state).some(x => x.s === "run")) return;
  frame++;
  render(true);
}, 120).unref();

/** Kartu "SIAP": ringkasan lengkap setelah tersambung (layar dibersihkan dulu di TTY). */
function ready() {
  const th = consoleTheme.getConsoleTheme(),
    mu = process.memoryUsage();
  if (process.stdout.isTTY && process.env.LOG_CLEAR !== "0")
    process.stdout.write("\x1b[2J\x1b[3J\x1b[H");
  const W = cards.termWidth(44, 100),
    inner = W - 4;
  // Tiap fakta satu baris pendek (bukan digabung "·" jadi satu baris panjang): kartu jadi lebih tinggi, tapi
  // tak ada baris yang perlu dipotong atau bisa "kelewat" terpecah di tengah kata/angka pada panel sempit.
  const facts = [
    [`${consoleTheme.dim("Perintah")}`, `${info.commands ?? "-"}`],
    [`${consoleTheme.dim("Kategori")}`, `${info.categories ?? "-"}`],
    [`${consoleTheme.dim("Plugin")}`, state.plugin.t ? "ok" : "-"],
    [`${consoleTheme.dim("Dashboard")}`, info.web || "-"],
    [`${consoleTheme.dim("Runtime")}`, `zapo-js ${version}`],
    [`${consoleTheme.dim("Node")}`, process.versions.node],
    [`${consoleTheme.dim("RAM")}`, `${(mu.rss / 1048576).toFixed(0)} MB`],
    [`${consoleTheme.dim("Boot")}`, `${((Date.now() - T0) / 1e3).toFixed(1)}s`],
    [`${consoleTheme.dim("Tema")}`, `${th.name} ${consoleTheme.dim("(ganti di web)")}`]
  ];
  const rows = [
    `${consoleTheme.chip("green", "ONLINE")} ${consoleTheme.bold(info.name || "Wudysoft")}${info.number ? " " + consoleTheme.dim("+" + info.number) : ""}`,
    ...facts.map(([k, v]) => `${k} ${v}`)
  ];
  const bn = banner();
  if (bn) {
    out(bn);
    out("");
  }
  out(
    cards.card({
      time: new Date()
        .toLocaleTimeString("id-ID", { hour12: false, timeZone: "Asia/Jakarta" })
        .replaceAll(".", ":"),
      tag: "READY",
      color: "green",
      rows: rows.map(r => ({ ansi: r }))
    })
  );
  out("");
}

const ui = {
  /** Set status satu langkah. s: run | ok | warn | err */
  step(key, s, text = "") {
    if (!state[key]) return;
    const old = state[key];
    state[key] = {
      s,
      t: text,
      pct: s === "run" ? old.pct : 0,
      since: s === "run" && old.s === "run" ? old.since : Date.now()
    };
    render();
  },
  /** Progres nyata (0-100) untuk langkah yang sedang berjalan (mis. memuat plugin). */
  progress(key, pct, text) {
    const st = state[key];
    if (!st) return;
    if (st.s === "wait" || st.s === "ok") st.since = Date.now();
    st.s = "run";
    st.pct = pct;
    if (text) st.t = text;
    render(true);
  },
  setInfo(o) {
    info = { ...info, ...o };
  },
  setTheme(id) {
    consoleTheme.setConsoleTheme(id);
    render();
  },
  banner,
  ready,
  /** Dipanggil logger untuk tiap baris log. true = dikonsumsi panel (jangan dicetak biasa). */
  handle(level, raw) {
    if (done || !canClear()) return false;
    const text = cards.strip(raw).trim();
    const pc = text.match(/PAIRING CODE\s*:\s*([A-Z0-9-]{6,})/i);
    if (pc) {
      code = pc[1];
      state.pair = { s: "run", t: "menunggu kode dimasukkan di WhatsApp" };
      render();
      return true;
    }
    const m = text.match(/^\[\s*([A-Z][A-Z _-]*?)\s*\]\s*(.*)$/s);
    if (m) {
      if (state.init.s === "run")
        state.init = { s: "ok", t: "konfigurasi & lingkungan siap", pct: 100, since: Date.now() };
      const tag = m[1].trim(),
        msg = m[2].split("\n")[0].trim(),
        bad = level === "error" || /gagal|error|tidak valid|ditolak/i.test(msg);
      const s = bad ? "err" : level === "warn" ? "warn" : "ok";
      if (/^(DATABASE|TURSO|SQLITE|MIGRATE|SYNC)/.test(tag)) {
        state.db = {
          s: bad
            ? s
            : tag.startsWith("DATABASE")
              ? "ok"
              : state.db.s === "wait"
                ? "ok"
                : state.db.s,
          t: msg || state.db.t
        };
        render();
        return true;
      }
      if (tag === "PLUGIN" && /berkas/.test(msg)) {
        state.plugin = { s: bad ? "warn" : "ok", t: msg };
        render();
        return true;
      }
      if (tag === "WEB") {
        state.web = { s, t: msg };
        render();
        return true;
      }
      if (tag === "SESSION") {
        state.session = { s: bad ? "warn" : "ok", t: msg };
        render();
        return true;
      }
      if (tag === "PAIRING") {
        state.pair = { s: bad ? "warn" : "run", t: msg };
        render();
        return true;
      }
      if (tag === "CONNECTED") {
        state.conn = { s: "ok", t: msg };
        if (state.pair.s !== "wait") state.pair = { s: "ok", t: "tertaut" };
        code = "";
        recent = [];
        render();
        done = true;
        ready();
        return true;
      }
      if (tag === "CONNECTION" || tag === "RECONNECT") {
        state.conn = { s: "run", t: msg || "menghubungkan…" };
        render();
        return true;
      }
      if (bad) {
        recent.push(`✖ [${tag}] ${msg}`);
        recent = recent.slice(-5);
        render();
        return true;
      }
    }
    if (level === "error" || level === "warn") {
      recent.push(`${level === "error" ? "✖" : "▲"} ${text.split("\n")[0]}`);
      recent = recent.slice(-5);
      render();
      return true;
    }
    return false;
  },
  /** Bentuk baris log modern: "12:34:56 │ ✔ pesan" (baris lanjutan diberi indent). */
  format(level, raw) {
    if (String(raw).startsWith(cards.CARD_MARK)) return String(raw).slice(cards.CARD_MARK.length); // kartu sudah dirender (lebar sesuai terminal)
    const t = new Date()
      .toLocaleTimeString("id-ID", { hour12: false, timeZone: "Asia/Jakarta" })
      .replaceAll(".", ":");
    const plain = cards.strip(raw);
    const m = plain.match(/^\s*\[ ?([A-Za-z0-9][A-Za-z0-9 _\-]{1,22}?) ?\]\s*([\s\S]*)$/);
    const named = m && !/^\d\d[.:]\d\d[.:]\d\d$/.test(m[1].trim());
    const row = {
      time: t,
      tag: named
        ? m[1].trim()
        : level === "error"
          ? "ERROR"
          : level === "warn"
            ? "WARN"
            : level === "ok"
              ? "OK"
              : "LOG",
      text: named ? (m[2] ?? "") : plain,
      level
    };
    const layout = process.env.LOG_LAYOUT || app.config?.log?.layout;
    if (layout === "tab" || layout === "flat")
      return cards.line({ ...row, layout, indent: Number(app.config?.log?.indent) || 2 });
    return cards.pill(row);
  },
  setRawWrite(fn) {
    rawWrite = fn;
  },
  get done() {
    return done;
  }
};

export { banner, ui };
