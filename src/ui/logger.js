// Menangkap output console ke ring buffer (untuk halaman Live Log) tanpa mengubah output asli.
import { EventEmitter } from "events";
import util from "util";
import { ui } from "./ui.js";
import { CARD_MARK } from "./cards.js";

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
  return String(s).replace(ANSI, "");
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
        .map(l => l.replace(/^[│\s]+|[│\s]+$/g, ""))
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
function installLogCapture() {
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
function lastLogId() {
  return seq;
}

export { logBus, stripAnsi, redact, pushLog, installLogCapture, getLogs, clearLogs, lastLogId };
