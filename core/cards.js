// Kartu & "pill" untuk log konsol: lebar mengikuti ukuran terminal saat ini (auto-resize), aman di pipe/pm2 (tanpa warna).
const ANSI = /\x1B\[[0-9;?]*[ -/]*[@-~]/g;
import { fg, chip, tint, getConsoleTheme } from "./console-theme.js";
const ESCNAME = n => (typeof n === "string" ? n : "white");
export const strip = s => String(s).replace(ANSI, "");
export const paint = (s, name, extra = "") => fg(ESCNAME(name), s, /1/.test(extra));
export const badge = (s, name) => chip(ESCNAME(name), s);
export const termWidth = (min = 44, max = 110) => Math.max(min, Math.min(process.stdout.columns || 80, max));
const vlen = s => [...strip(s)].length; // lebar tampilan sederhana (emoji ±1)
export const clip = (s, n) => { const a = [...strip(s)]; return a.length > n ? a.slice(0, Math.max(0, n - 1)).join("") + "…" : a.join(""); };
const TAGS = { PLUGIN: "cyan", BOOT: "magenta", POLL: "magenta", GROUP: "green", CONNECTION: "yellow", WATCHDOG: "yellow", ERROR: "red", MENU: "blue", CMD: "blue", WEB: "cyan", DB: "gray", SESSION: "green", RECONNECT: "yellow", CONNECTED: "green", CALL: "magenta", TURSO: "gray" };
export const tagColor = tag => TAGS[String(tag).split(/[\s_-]/)[0].toUpperCase()] || "cyan";

/** Pill satu baris: `14:02:11 │ TAG  pesan…` dipangkas sesuai lebar terminal. */
export function pill({ time, tag, text, level = "info" }) {
  const W = termWidth(40, 160), tagTxt = String(tag).toUpperCase();
  const lead = `${time} │ ${tagTxt} `;
  const room = Math.max(10, W - vlen(lead) - 3 - (level === "error" ? 6 : level === "warn" ? 7 : 0));
  const lv = { error: "red", warn: "yellow", ok: "green", info: "white" }[level] || "white";
  let lines = String(text).split("\n");
  // peringatan/error tidak dipotong: dibungkus ke baris berikutnya (info/ok dipangkas rapi satu baris)
  if (level === "error" || level === "warn") lines = lines.flatMap(l => { const a = [...l], o = []; for (let i = 0; i < Math.max(a.length, 1); i += room) o.push(a.slice(i, i + room).join("")); return o; });
  const first = clip(lines[0], room);
  const pad = " ".repeat(vlen(time)) + paint(" │ ", "gray") + " ".repeat(vlen(tagTxt) + 3);
  // warn/error: isi pesan diberi LATAR (tint) agar menonjol; info/ok: teks berwarna biasa
  const body = t => (level === "error" || level === "warn" ? tint(lv, t) : paint(t, lv));
  const lvChip = level === "error" ? badge("ERR", "red") + " " : level === "warn" ? badge("WARN", "yellow") + " " : "";
  return `${paint(time, "gray")} ${paint("│", "gray")} ${badge(tagTxt, tagColor(tag))} ${lvChip}${body(first)}` +
    lines.slice(1, level === "error" || level === "warn" ? 12 : 8).map(l => `\n${pad}${body(clip(l, room))}`).join("");
}

/** Kartu berbingkai: judul (tag + waktu) + beberapa baris; semua dipotong agar muat. */
export function card({ time, tag, color, rows = [] }) {
  const W = termWidth(44, 100), inner = W - 4, [tl, tr, bl, br, h, v] = getConsoleTheme().box;
  const col = color || tagColor(tag);
  const head = ` ${badge(String(tag).toUpperCase(), col)} ${paint(time, "gray")} `;
  const fill = Math.max(0, W - 3 - vlen(head));
  const top = paint(tl + h, col) + head + paint(h.repeat(fill) + tr, col);
  const body = rows.map(r => { const t = r.ansi ?? clip(r, inner); return paint(v + " ", col) + t + " ".repeat(Math.max(0, inner - vlen(t))) + paint(" " + v, col); });
  return [top, ...body, paint(bl + h.repeat(W - 2) + br, col)].join("\n");
}
export const CARD_MARK = "⁣";
