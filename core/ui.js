// Konsol modern: panel status startup yang di-render ulang (clear) tiap langkah selesai, lalu log berformat rapi.
// Hanya aktif di terminal interaktif (TTY); di pm2/docker/pipe tetap berupa baris log biasa (tanpa clear).
import { createRequire } from "node:module";
import { pill, strip as stripC, CARD_MARK } from "./cards.js";

const A = { reset: "\x1b[0m", dim: "\x1b[2m", bold: "\x1b[1m", red: "\x1b[31m", green: "\x1b[32m", yellow: "\x1b[33m", cyan: "\x1b[36m", gray: "\x1b[90m", mag: "\x1b[35m" };
const ANSI = /\x1B\[[0-9;?]*[ -/]*[@-~]/g;
const strip = s => String(s).replace(ANSI, "");
const color = process.stdout.isTTY && !process.env.NO_COLOR;
const c = (code, s) => (color ? `${code}${s}${A.reset}` : String(s));

const STEPS = [["db", "Database"], ["plugin", "Plugin"], ["web", "Dashboard"], ["session", "Sesi"], ["pair", "Pairing"], ["conn", "Koneksi"]];
const state = Object.fromEntries(STEPS.map(([k]) => [k, { s: "wait", t: "" }]));
let code = "", done = false, recent = [], version = "";
const canClear = () => process.stdout.isTTY && process.env.LOG_CLEAR !== "0" && !done;
let rawWrite = null;
const out = s => (rawWrite || process.stdout.write.bind(process.stdout))(s + "\n");

try { version = createRequire(import.meta.url)("zapo-js/package.json").version; } catch {}

const SPIN = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"]; let frame = 0;
const ICON = { wait: c(A.gray, "○"), get run() { return c(A.cyan, SPIN[frame % SPIN.length]); }, ok: c(A.green, "✔"), warn: c(A.yellow, "▲"), err: c(A.red, "✖") };
const cut = (s, n) => { s = strip(s).replace(/\s+/g, " ").trim(); return s.length > n ? s.slice(0, n - 1) + "…" : s; };

function render(frameOnly = false) {
  if (!canClear()) return;
  const W = Math.min(process.stdout.columns || 72, 76);
  const title = ` ◆ WUDYSOFT   zapo-js ${version || ""} · Node ${process.versions.node} · pid ${process.pid}`;
  const L = [];
  L.push(c(A.cyan, "╭" + "─".repeat(W - 2) + "╮"));
  L.push(c(A.cyan, "│") + c(A.bold, title.padEnd(W - 2).slice(0, W - 2)) + c(A.cyan, "│"));
  L.push(c(A.cyan, "╰" + "─".repeat(W - 2) + "╯"), "");
  for (const [k, label] of STEPS) {
    const st = state[k];
    if (st.s === "wait" && !st.t) continue;
    L.push(`  ${ICON[st.s]}  ${c(A.bold, label.padEnd(10))} ${st.s === "err" ? c(A.red, cut(st.t, W - 18)) : c(st.s === "wait" ? A.gray : "", cut(st.t, W - 18))}`);
  }
  if (code) L.push("", `  ${c(A.yellow, "PAIRING CODE")}  ${c(A.bold + A.green, code)}`, c(A.gray, "  WhatsApp → Perangkat tertaut → Tautkan dengan nomor telepon"));
  if (recent.length) L.push("", ...recent.map(r => c(A.gray, "  " + cut(r, W - 4))));
  if (frameOnly) { process.stdout.write("\x1b[H" + L.map(l => l + "\x1b[K").join("\n") + "\n"); return; } // timpa di tempat → tanpa kedip
  process.stdout.write("\x1b[2J\x1b[3J\x1b[H"); // bersihkan layar + scrollback
  out(L.join("\n"));
}
if (process.stdout.isTTY) process.stdout.on("resize", () => { try { render(); } catch {} }); // panel mengikuti ukuran terminal
// Animasi spinner: hanya menimpa panel di tempat (tanpa clear) selama ada langkah "run".
setInterval(() => {
  if (!canClear() || !Object.values(state).some(x => x.s === "run")) return;
  frame++;
  render(true);
}, 120).unref();

export const ui = {
  /** Set status satu langkah. s: run | ok | warn | err */
  step(key, s, text = "") { if (!state[key]) return; state[key] = { s, t: text }; render(); },
  /** Dipanggil logger untuk tiap baris log. true = dikonsumsi panel (jangan dicetak biasa). */
  handle(level, raw) {
    if (done || !canClear()) return false;
    const text = strip(raw).trim();
    const pc = text.match(/PAIRING CODE\s*:\s*([A-Z0-9-]{6,})/i);
    if (pc) { code = pc[1]; state.pair = { s: "run", t: "menunggu kode dimasukkan di WhatsApp" }; render(); return true; }
    const m = text.match(/^\[\s*([A-Z][A-Z _-]*?)\s*\]\s*(.*)$/s);
    if (m) {
      const tag = m[1].trim(), msg = m[2].split("\n")[0].trim(), bad = level === "error" || /gagal|error|tidak valid|ditolak/i.test(msg);
      const s = bad ? "err" : level === "warn" ? "warn" : "ok";
      if (/^(DATABASE|TURSO|SQLITE|MIGRATE|SYNC)/.test(tag)) { state.db = { s: bad ? s : (tag.startsWith("DATABASE") ? "ok" : state.db.s === "wait" ? "ok" : state.db.s), t: msg || state.db.t }; render(); return true; }
      if (tag === "PLUGIN" && /berkas/.test(msg)) { state.plugin = { s: bad ? "warn" : "ok", t: msg }; render(); return true; }
      if (tag === "WEB") { state.web = { s, t: msg }; render(); return true; }
      if (tag === "SESSION") { state.session = { s: bad ? "warn" : "ok", t: msg }; render(); return true; }
      if (tag === "PAIRING") { state.pair = { s: bad ? "warn" : "run", t: msg }; render(); return true; }
      if (tag === "CONNECTED") { state.conn = { s: "ok", t: msg }; if (state.pair.s !== "wait") state.pair = { s: "ok", t: "tertaut" }; code = ""; recent = []; render(); done = true; return true; }
      if (tag === "CONNECTION" || tag === "RECONNECT") { state.conn = { s: "run", t: msg || "menghubungkan…" }; render(); return true; }
      if (bad) { recent.push(`✖ [${tag}] ${msg}`); recent = recent.slice(-5); render(); return true; }
    }
    if (level === "error" || level === "warn") { recent.push(`${level === "error" ? "✖" : "▲"} ${text.split("\n")[0]}`); recent = recent.slice(-5); render(); return true; }
    return false;
  },
  /** Bentuk baris log modern: "12:34:56 │ ✔ pesan" (baris lanjutan diberi indent). */
  format(level, raw) {
    if (String(raw).startsWith(CARD_MARK)) return String(raw).slice(CARD_MARK.length); // kartu sudah dirender (lebar sesuai terminal)
    const t = new Date().toLocaleTimeString("id-ID", { hour12: false, timeZone: "Asia/Jakarta" }).replace(/\./g, ":");
    const plain = stripC(raw);
    const m = plain.match(/^\s*\[ ?([A-Za-z0-9][A-Za-z0-9 _\-]{1,22}?) ?\]\s*([\s\S]*)$/);
    if (m && !/^\d\d[.:]\d\d[.:]\d\d$/.test(m[1].trim())) return pill({ time: t, tag: m[1].trim(), text: m[2] || "", level });
    const lv = { error: [A.red, "✖"], warn: [A.yellow, "▲"], ok: [A.green, "✔"], info: [A.cyan, "●"] }[level] || [A.cyan, "●"];
    const lines = String(raw).split("\n");
    const head = `${c(A.gray, t)} ${c(A.gray, "│")} ${c(lv[0], lv[1])} `;
    const pad = " ".repeat(8) + c(A.gray, " │ ") + "  ";
    return head + lines[0] + (lines.length > 1 ? "\n" + lines.slice(1).map(l => pad + l).join("\n") : "");
  },
  setRawWrite(fn) { rawWrite = fn; },
  get done() { return done; }
};
