// Kartu & "pill" untuk log konsol: lebar mengikuti ukuran terminal saat ini (auto-resize), aman di pipe/pm2 (tanpa warna).
const ANSI = /\x1B\[[0-9;?]*[ -/]*[@-~]/g;
const useColor = () => process.stdout.isTTY && !process.env.NO_COLOR;
const ESC = "\x1b[";
const FG = { red: 31, green: 32, yellow: 33, blue: 34, magenta: 35, cyan: 36, gray: 90, white: 97 };
const BG = { red: 41, green: 42, yellow: 43, blue: 44, magenta: 45, cyan: 46, gray: 100, white: 47 };
export const strip = s => String(s).replace(ANSI, "");
export const paint = (s, fg, extra = "") => (useColor() ? `${ESC}${extra}${FG[fg] || 39}m${s}${ESC}0m` : String(s));
export const badge = (s, bg) => (useColor() ? `${ESC}30;${BG[bg] || 100};1m ${s} ${ESC}0m` : `[${s}]`);
export const termWidth = (min = 44, max = 110) => Math.max(min, Math.min(process.stdout.columns || 80, max));
const vlen = s => [...strip(s)].length; // lebar tampilan sederhana (emoji ±1)
export const clip = (s, n) => { const a = [...strip(s)]; return a.length > n ? a.slice(0, Math.max(0, n - 1)).join("") + "…" : a.join(""); };
const TAGS = { PLUGIN: "cyan", BOOT: "magenta", POLL: "magenta", GROUP: "green", CONNECTION: "yellow", WATCHDOG: "yellow", ERROR: "red", MENU: "blue", CMD: "blue", WEB: "cyan", DB: "gray", SESSION: "green", RECONNECT: "yellow", CONNECTED: "green", CALL: "magenta", TURSO: "gray" };
export const tagColor = tag => TAGS[String(tag).split(/[\s_-]/)[0].toUpperCase()] || "cyan";

/** Pill satu baris: `14:02:11 │ TAG  pesan…` dipangkas sesuai lebar terminal. */
export function pill({ time, tag, text, level = "info" }) {
  const W = termWidth(40, 160), tagTxt = String(tag).toUpperCase();
  const lead = `${time} │ ${tagTxt} `;
  const room = Math.max(10, W - vlen(lead) - 3);
  const lv = { error: "red", warn: "yellow", ok: "green", info: "white" }[level] || "white";
  let lines = String(text).split("\n");
  // peringatan/error tidak dipotong: dibungkus ke baris berikutnya (info/ok dipangkas rapi satu baris)
  if (level === "error" || level === "warn") lines = lines.flatMap(l => { const a = [...l], o = []; for (let i = 0; i < Math.max(a.length, 1); i += room) o.push(a.slice(i, i + room).join("")); return o; });
  const first = clip(lines[0], room);
  const pad = " ".repeat(vlen(time)) + paint(" │ ", "gray");
  return `${paint(time, "gray")} ${paint("│", "gray")} ${badge(tagTxt, tagColor(tag))} ${paint(first, lv)}` +
    lines.slice(1, level === "error" || level === "warn" ? 12 : 8).map(l => `\n${pad}${paint(clip(l, room + vlen(tagTxt)), lv)}`).join("");
}

/** Kartu berbingkai: judul (tag + waktu) + beberapa baris; semua dipotong agar muat. */
export function card({ time, tag, color, rows = [] }) {
  const W = termWidth(44, 100), inner = W - 4;
  const col = color || tagColor(tag);
  const head = ` ${badge(String(tag).toUpperCase(), col)} ${paint(time, "gray")} `;
  const fill = Math.max(0, W - 3 - vlen(head));
  const top = paint("╭─", col) + head + paint("─".repeat(fill) + "╮", col);
  const body = rows.map(r => paint("│ ", col) + String(r.ansi ?? clip(r, inner)) + " ".repeat(Math.max(0, inner - vlen(r.ansi ?? clip(r, inner)))) + paint(" │", col));
  return [top, ...body, paint("╰" + "─".repeat(W - 2) + "╯", col)].join("\n");
}
export const CARD_MARK = "⁣";
