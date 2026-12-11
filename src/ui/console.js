import { EventEmitter } from "node:events";
import util from "node:util";

import { CARD_MARK } from "@/ui/cards.js";
import { ui } from "@/ui/ui.js";

// Menangkap output console ke ring buffer (untuk halaman Live Log) tanpa mengubah output asli.

const MAX = 1500,
  MAXLEN = 20000; // batas pengaman memori saja (bukan pemotong tampilan: konsol membungkus baris panjang)
const ANSI = /\x1B\[[0-9;?]*[ -/]*[@-~]/g;
// token JWT/Turso, header Bearer, dan parameter token umum tidak boleh bocor ke dashboard
const SECRETS = [
  [/eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{5,}/g, "[token-disembunyikan]"],
  [
    /(authToken|auth_token|token|apikey|api_key|password|secret)(["']?\s*[:=]\s*["']?)([A-Za-z0-9_\-./+=]{12,})/gi,
    "$1$2[disembunyikan]"
  ],
  [/(Bearer\s+)[A-Za-z0-9_\-./+=]{12,}/gi, "$1[disembunyikan]"]
];

const logBus = new EventEmitter();
logBus.setMaxListeners(0);
const buffer = [];
let seq = 0;

function stripAnsi(s) {
  return String(s).replaceAll(ANSI, "");
}
function redact(s) {
  return SECRETS.reduce((t, [re, rep]) => t.replace(re, rep), String(s));
}

function guessLevel(text, fallback) {
  if (fallback !== "info") return fallback;
  if (/\b(ERROR|ERR\b|FATAL|UNCAUGHT|UNHANDLED|ANTI-CRASH|gagal|failed)\b|✗|❌/i.test(text))
    return "error";
  if (/\b(WARN|WARNING|PERINGATAN|RECONNECT|dihentikan|ditutup)\b/i.test(text)) return "warn";
  if (/\b(CONNECTED|BERHASIL|SUCCESS|LOADED|ONLINE)\b|✓|✅/i.test(text)) return "ok";
  return "info";
}

function pushLog(level, args) {
  let raw;
  try {
    raw = util.format(...args);
  } catch {
    raw = args.map(String).join(" ");
  }
  raw = redact(raw);
  if (raw.length > MAXLEN) raw = raw.slice(0, MAXLEN) + "… (dipotong)";
  let text = stripAnsi(raw);
  if (raw.startsWith(CARD_MARK)) {
    // kartu konsol → satu baris ringkas untuk dashboard: [ TAG ] baris1 · baris2
    const ls = text.slice(CARD_MARK.length).split("\n");
    const tag = (ls[0].match(/[A-Z]{3,}/) || ["LOG"])[0];
    text =
      `[ ${tag} ] ` +
      ls
        .slice(1, -1)
        .map(l => l.replaceAll(/^[│\s]+|[│\s]+$/g, ""))
        .join(" · ");
  }
  if (!text.trim()) return null;
  const entry = { id: ++seq, ts: Date.now(), level: guessLevel(text, level), text, raw };
  buffer.push(entry);
  if (buffer.length > MAX) buffer.splice(0, buffer.length - MAX);
  logBus.emit("log", entry);
  return entry;
}

let installed = false;
function captureLogs() {
  if (installed) return;
  installed = true;
  for (const [m, level] of [
    ["log", "info"],
    ["info", "info"],
    ["warn", "warn"],
    ["error", "error"],
    ["debug", "info"]
  ]) {
    const orig = console[m].bind(console);
    console[m] = (...a) => {
      let entry = null;
      try {
        entry = pushLog(level, a);
      } catch {}
      try {
        if (entry) {
          if (ui.handle(entry.level, entry.raw)) return; // dikonsumsi panel startup
          return orig(ui.format(entry.level, entry.raw)); // baris log rapi: waktu │ ikon pesan
        }
      } catch {}
      orig(...a);
    };
  }
}

function getLogs({ since = 0, limit = 500, level, q } = {}) {
  let list = buffer.filter(e => e.id > since);
  if (level && level !== "all") list = list.filter(e => e.level === level);
  if (q) {
    const n = String(q).toLowerCase();
    list = list.filter(e => e.text.toLowerCase().includes(n));
  }
  return list.slice(-limit);
}
function clearLogs() {
  buffer.length = 0;
}

// Tema konsol (warna 256, latar teks, bar, spinner) — dipakai panel startup, pill/kartu log, dan banner siap.
function noColor() {
  return !process.stdout.isTTY || !!process.env.NO_COLOR;
}
function mk(p, extra = {}) {
  return {
    palette: p,
    bar: ["█", "░"],
    spin: ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"],
    box: ["╭", "╮", "╰", "╯", "─", "│"],
    grad: [99, 105, 111, 117, 123],
    chip: true,
    ...extra
  };
}
const CONSOLE_THEMES = {
  trending: {
    name: "Trending",
    log: "pill",
    ...mk(
      { red: 204, green: 78, yellow: 221, blue: 75, magenta: 177, cyan: 87, gray: 245, white: 255 },
      { bar: ["━", "─"], grad: [201, 165, 129, 93, 57, 51] }
    )
  },
  modern: {
    name: "Modern",
    log: "pill",
    ...mk(
      {
        red: 203,
        green: 114,
        yellow: 179,
        blue: 69,
        magenta: 140,
        cyan: 80,
        gray: 244,
        white: 252
      },
      { grad: [39, 45, 81, 117, 153] }
    )
  },
  neon: {
    name: "Neon",
    log: "brutalist",
    ...mk(
      { red: 197, green: 46, yellow: 226, blue: 39, magenta: 201, cyan: 51, gray: 242, white: 231 },
      { bar: ["▰", "▱"], grad: [201, 207, 213, 219, 225], box: ["┏", "┓", "┗", "┛", "━", "┃"] }
    )
  },
  // Pasangan tema bot (WhatsApp) → konsol, supaya log dan pesan WhatsApp satu gaya
  soft: {
    name: "Soft",
    log: "curved",
    ...mk(
      {
        red: 217,
        green: 151,
        yellow: 223,
        blue: 111,
        magenta: 183,
        cyan: 152,
        gray: 245,
        white: 255
      },
      { bar: ["▰", "▱"], grad: [217, 218, 219, 183, 147], box: ["╭", "╮", "╰", "╯", "─", "┃"] }
    )
  },
  neoxr: {
    name: "Neoxr",
    log: "bracket",
    ...mk(
      { red: 196, green: 40, yellow: 220, blue: 33, magenta: 129, cyan: 45, gray: 243, white: 255 },
      { bar: ["▮", "▯"], grad: [196, 202, 208, 214, 220], box: ["╔", "╗", "╚", "╝", "═", "║"] }
    )
  },
  arrow: {
    name: "Arrow",
    log: "arrow",
    ...mk(
      { red: 203, green: 77, yellow: 185, blue: 74, magenta: 139, cyan: 80, gray: 244, white: 253 },
      { bar: ["▸", "·"], grad: [74, 80, 86, 122, 158] }
    )
  },
  royal: {
    name: "Royal",
    log: "bracket",
    ...mk(
      { red: 160, green: 71, yellow: 220, blue: 62, magenta: 97, cyan: 74, gray: 245, white: 230 },
      { bar: ["═", "─"], grad: [94, 136, 178, 220, 222], box: ["╔", "╗", "╚", "╝", "═", "║"] }
    )
  },
  tech: {
    name: "Tech",
    log: "dots",
    ...mk(
      { red: 203, green: 48, yellow: 191, blue: 39, magenta: 135, cyan: 51, gray: 242, white: 231 },
      { bar: ["■", "□"], grad: [22, 28, 34, 40, 46], box: ["┏", "┓", "┗", "┛", "━", "┃"] }
    )
  },
  glass: {
    name: "Glass",
    log: "curved",
    ...mk(
      {
        red: 211,
        green: 121,
        yellow: 229,
        blue: 117,
        magenta: 183,
        cyan: 159,
        gray: 249,
        white: 255
      },
      { bar: ["▓", "░"], grad: [195, 159, 123, 117, 111] }
    )
  },
  aurora: {
    name: "Aurora",
    log: "dots",
    ...mk(
      { red: 204, green: 84, yellow: 227, blue: 69, magenta: 171, cyan: 86, gray: 244, white: 255 },
      { bar: ["━", "╌"], grad: [48, 42, 36, 99, 135, 171] }
    )
  },
  cyber: {
    name: "Cyber",
    log: "retro",
    ...mk(
      { red: 197, green: 46, yellow: 226, blue: 27, magenta: 201, cyan: 51, gray: 240, white: 231 },
      { bar: ["▰", "▱"], grad: [201, 165, 129, 51, 45], box: ["┏", "┓", "┗", "┛", "━", "┃"] }
    )
  },
  curved: {
    name: "Curved",
    log: "curved",
    ...mk(
      {
        red: 210,
        green: 115,
        yellow: 222,
        blue: 110,
        magenta: 176,
        cyan: 116,
        gray: 245,
        white: 254
      },
      { bar: ["━", "╌"], grad: [110, 116, 122, 158, 194], box: ["╭", "╮", "╰", "╯", "─", "│"] }
    )
  },
  supreme: {
    name: "Supreme",
    log: "supreme",
    ...mk(
      { red: 196, green: 40, yellow: 226, blue: 27, magenta: 200, cyan: 45, gray: 244, white: 231 },
      { bar: ["█", "░"], grad: [196, 160, 124, 231, 196], box: ["┏", "┓", "┗", "┛", "━", "┃"] }
    )
  },
  brutalist: {
    name: "Brutalist",
    log: "brutalist",
    ...mk(
      { red: 196, green: 46, yellow: 220, blue: 21, magenta: 201, cyan: 51, gray: 245, white: 255 },
      { bar: ["█", "▒"], grad: [231, 250, 244, 238, 232], box: ["█", "█", "█", "█", "▀", "█"] }
    )
  },
  sunset: {
    name: "Sunset",
    log: "arrow",
    ...mk(
      {
        red: 203,
        green: 150,
        yellow: 215,
        blue: 105,
        magenta: 170,
        cyan: 174,
        gray: 244,
        white: 255
      },
      { bar: ["▰", "▱"], grad: [196, 202, 208, 214, 175, 135] }
    )
  },
  ocean: {
    name: "Ocean",
    log: "curved",
    ...mk(
      { red: 204, green: 79, yellow: 186, blue: 33, magenta: 104, cyan: 45, gray: 243, white: 255 },
      { bar: ["▓", "░"], grad: [17, 24, 31, 38, 45, 51] }
    )
  },
  dracula: {
    name: "Dracula",
    log: "dots",
    ...mk(
      {
        red: 210,
        green: 84,
        yellow: 228,
        blue: 111,
        magenta: 212,
        cyan: 117,
        gray: 103,
        white: 255
      },
      { bar: ["━", "─"], grad: [141, 177, 212, 219, 117] }
    )
  },
  nord: {
    name: "Nord",
    log: "minimal",
    ...mk(
      {
        red: 167,
        green: 108,
        yellow: 222,
        blue: 110,
        magenta: 139,
        cyan: 116,
        gray: 245,
        white: 253
      },
      { bar: ["▬", "─"], grad: [110, 109, 108, 116, 152] }
    )
  },
  matrix: {
    name: "Matrix",
    log: "retro",
    ...mk(
      { red: 196, green: 46, yellow: 190, blue: 34, magenta: 41, cyan: 48, gray: 28, white: 120 },
      { bar: ["▌", " "], grad: [22, 28, 34, 40, 46, 83], box: ["┌", "┐", "└", "┘", "─", "│"] }
    )
  },
  sakura: {
    name: "Sakura",
    log: "curved",
    ...mk(
      {
        red: 204,
        green: 150,
        yellow: 223,
        blue: 147,
        magenta: 218,
        cyan: 195,
        gray: 245,
        white: 255
      },
      { bar: ["❀", "·"], grad: [218, 219, 225, 224, 217], box: ["╭", "╮", "╰", "╯", "─", "│"] }
    )
  },
  classic: {
    name: "Klasik",
    log: "bracket",
    ...mk(
      { red: 1, green: 2, yellow: 3, blue: 4, magenta: 5, cyan: 6, gray: 8, white: 7 },
      {
        bar: ["#", "-"],
        spin: ["|", "/", "-", "\\"],
        grad: [6, 6, 6],
        box: ["+", "+", "+", "+", "-", "|"],
        chip: false
      }
    )
  },
  mono: {
    name: "Monokrom",
    log: "minimal",
    ...mk(
      {},
      {
        bar: ["=", "."],
        spin: ["-", "\\", "|", "/"],
        grad: [],
        box: ["+", "+", "+", "+", "-", "|"],
        chip: false
      }
    ),
    mono: true
  }
};
const CONSOLE_THEME_IDS = Object.keys(CONSOLE_THEMES);
let current = CONSOLE_THEMES[process.env.LOG_THEME] ? process.env.LOG_THEME : "trending";
function getConsoleTheme() {
  return { id: current, ...CONSOLE_THEMES[current] };
}
function setConsoleTheme(id) {
  if (CONSOLE_THEMES[id]) current = id;
  return current;
}
function colorOn() {
  return !noColor() && !CONSOLE_THEMES[current].mono;
}
const RESET = "\x1b[0m";
function n(name) {
  return CONSOLE_THEMES[current].palette[name];
}
/** Teks berwarna (nama palet atau nomor 256). */
function fg(name, s, bold = false) {
  return colorOn() && n(name) !== undefined
    ? `\x1b[${bold ? "1;" : ""}38;5;${typeof name === "number" ? name : n(name)}m${s}${RESET}`
    : bold && colorOn()
      ? `\x1b[1m${s}${RESET}`
      : String(s);
}
/** Chip dengan LATAR berwarna (teks gelap) — gaya "badge". */
function chip(name, s) {
  return colorOn() && n(name) !== undefined
    ? `\x1b[1;38;5;16;48;5;${n(name)}m ${s} ${RESET}`
    : `[${s}]`;
}
/** Teks dengan latar gelap tipis (untuk isi pesan). */
function tint(name, s) {
  return colorOn() && n(name) !== undefined
    ? `\x1b[38;5;${n(name)};48;5;236m ${s} ${RESET}`
    : String(s);
}
function dim(s) {
  return colorOn() ? `\x1b[2m${s}${RESET}` : String(s);
}
function bold(s) {
  return colorOn() ? `\x1b[1m${s}${RESET}` : String(s);
}
/** Gradien horizontal per karakter. */
function gradient(s) {
  const g = CONSOLE_THEMES[current].grad;
  if (!colorOn() || !g.length) return String(s);
  const a = [...String(s)];
  return (
    a
      .map((ch, i) =>
        ch === " " ? ch : `\x1b[38;5;${g[Math.floor((i / Math.max(a.length, 1)) * g.length)]}m${ch}`
      )
      .join("") + RESET
  );
}

export {
  logBus,
  stripAnsi,
  redact,
  pushLog,
  captureLogs,
  getLogs,
  clearLogs,
  CONSOLE_THEMES,
  CONSOLE_THEME_IDS,
  getConsoleTheme,
  setConsoleTheme,
  colorOn,
  fg,
  chip,
  tint,
  dim,
  bold,
  gradient
};
