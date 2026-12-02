// Kartu & "pill" untuk log konsol: lebar mengikuti ukuran terminal saat ini (auto-resize), aman di pipe/pm2 (tanpa warna).
const ANSI = /\x1B\[[0-9;?]*[ -/]*[@-~]/g;
import { fg, chip, tint, getConsoleTheme } from "./console-theme.js";
const ESCNAME = n => (typeof n === "string" ? n : "white");
export const strip = s => String(s).replace(ANSI, "");
export const paint = (s, name, extra = "") => fg(ESCNAME(name), s, /1/.test(extra));
export const badge = (s, name) => chip(ESCNAME(name), s);

// Banyak panel web hosting (dashboard VPS/bot) menjalankan proses dalam pty yang kolomnya dipatok ke default
// (umumnya 80) dan TIDAK PERNAH mengirim resize meski layar aslinya jauh lebih sempit (khususnya di HP) —
// akibatnya baris log "kelewat"/terpotong di tengah kata karena panel itu sendiri yang memaksa wrap. Kalau kolom
// yang dilaporkan masih persis default (80), itu tidak bisa dipercaya → pakai lebar aman. Kalau sudah pernah
// di-resize ke nilai lain, berarti panelnya memang melaporkan ukuran asli → dipakai apa adanya.
// Override manual: env CONSOLE_WIDTH=<n>.
const SAFE_DEFAULT_WIDTH = 46;
const envWidth = () => {
  const n = parseInt(process.env.CONSOLE_WIDTH || "", 10);
  return Number.isFinite(n) && n > 0 ? n : null;
};
export const termWidth = (min = 44, max = 110) => {
  const reported = process.stdout.columns;
  const cols = envWidth() ?? (reported && reported !== 80 ? reported : SAFE_DEFAULT_WIDTH);
  return Math.max(min, Math.min(cols, max));
};

const vlen = s => [...strip(s)].length; // lebar tampilan sederhana (emoji ±1)
/** Potong teks POLOS ke `n` kolom (tanpa menjaga warna — dipakai utk tag/label yg memang tanpa ANSI). */
export const clip = (s, n) => {
  const a = [...strip(s)];
  return a.length > n ? a.slice(0, Math.max(0, n - 1)).join("") + "…" : a.join("");
};

/**
 * Potong teks yang MUNGKIN mengandung kode ANSI ke `n` kolom tampilan, sambil mempertahankan warnanya
 * (dibanding `clip()` yang membuang semua warna). Kode escape tidak dihitung sebagai lebar. Menutup dengan
 * reset warna kalau terpotong di tengah segmen berwarna, agar warna tidak "bocor" ke teks berikutnya.
 */
export function clipAnsi(s, n) {
  const str = String(s);
  if (vlen(str) <= n) return str; // sudah muat, tak perlu apa-apa
  const budget = Math.max(0, n - 1); // sisakan 1 kolom utk "…" agar hasil akhir tetap ≤ n
  let visible = 0,
    out = "",
    i = 0;
  ANSI.lastIndex = 0;
  while (i < str.length && visible < budget) {
    ANSI.lastIndex = i;
    const m = ANSI.exec(str);
    if (m && m.index === i) {
      out += m[0];
      i += m[0].length;
      continue;
    }
    out += str[i];
    visible++;
    i++;
  }
  return out + "…\x1b[0m";
}

/** Bungkus teks POLOS ke beberapa baris sepanjang maks `n` kolom, pada batas spasi (tidak memotong kata). */
export function wrapWords(text, n) {
  const words = String(text)
    .split(/(\s+)/)
    .filter(w => w !== "");
  const lines = [];
  let cur = "";
  for (let w of words) {
    while (vlen(w) > n) {
      // kata tunggal lebih panjang dari lebar baris: terpaksa dipotong per-karakter
      const a = [...w];
      if (cur) {
        lines.push(cur);
        cur = "";
      }
      lines.push(a.slice(0, n).join(""));
      w = a.slice(n).join("");
    }
    if (vlen(cur) + vlen(w) > n) {
      lines.push(cur.replace(/\s+$/, ""));
      cur = w.trimStart();
    } else cur += w;
  }
  if (cur.trim() || !lines.length) lines.push(cur.replace(/\s+$/, ""));
  return lines;
}

const TAGS = {
  PLUGIN: "cyan",
  BOOT: "magenta",
  POLL: "magenta",
  GROUP: "green",
  CONNECTION: "yellow",
  WATCHDOG: "yellow",
  ERROR: "red",
  MENU: "blue",
  CMD: "blue",
  WEB: "cyan",
  DB: "gray",
  SESSION: "green",
  RECONNECT: "yellow",
  CONNECTED: "green",
  CALL: "magenta",
  TURSO: "gray"
};
export const tagColor = tag =>
  TAGS[
    String(tag)
      .split(/[\s_-]/)[0]
      .toUpperCase()
  ] || "cyan";

/** Pill satu baris: `14:02:11 │ TAG  pesan…` dipangkas sesuai lebar terminal. */
export function pill({ time, tag, text, level = "info" }) {
  const W = termWidth(40, 160),
    tagTxt = String(tag).toUpperCase();
  const lead = `${time} │ ${tagTxt} `;
  const room = Math.max(
    10,
    W - vlen(lead) - 3 - (level === "error" ? 6 : level === "warn" ? 7 : 0)
  );
  const lv = { error: "red", warn: "yellow", ok: "green", info: "white" }[level] || "white";
  let lines = String(text).split("\n");
  // peringatan/error tidak dipotong: dibungkus ke baris berikutnya pada batas KATA (info/ok dipangkas rapi satu baris)
  if (level === "error" || level === "warn") lines = lines.flatMap(l => wrapWords(l, room));
  const first = clip(lines[0], room);
  const pad = " ".repeat(vlen(time)) + paint(" │ ", "gray") + " ".repeat(vlen(tagTxt) + 3);
  // warn/error: isi pesan diberi LATAR (tint) agar menonjol; info/ok: teks berwarna biasa
  const body = t => (level === "error" || level === "warn" ? tint(lv, t) : paint(t, lv));
  const lvChip =
    level === "error"
      ? badge("ERR", "red") + " "
      : level === "warn"
        ? badge("WARN", "yellow") + " "
        : "";
  return (
    `${paint(time, "gray")} ${paint("│", "gray")} ${badge(tagTxt, tagColor(tag))} ${lvChip}${body(first)}` +
    lines
      .slice(1, level === "error" || level === "warn" ? 12 : 8)
      .map(l => `\n${pad}${body(clip(l, room))}`)
      .join("")
  );
}

/** Kartu berbingkai: judul (tag + waktu) + beberapa baris; semua dipotong (ANSI-aman) agar muat, tanpa pernah melebihi lebar. */
export function card({ time, tag, color, rows = [] }) {
  const W = termWidth(44, 100),
    inner = W - 4,
    [tl, tr, bl, br, h, v] = getConsoleTheme().box;
  const col = color || tagColor(tag);
  const head = ` ${badge(String(tag).toUpperCase(), col)} ${paint(time, "gray")} `;
  const fill = Math.max(0, W - 3 - vlen(head));
  const top = paint(tl + h, col) + head + paint(h.repeat(fill) + tr, col);
  const body = rows.map(r => {
    const t = clipAnsi(r.ansi ?? r, inner);
    return paint(v + " ", col) + t + " ".repeat(Math.max(0, inner - vlen(t))) + paint(" " + v, col);
  });
  return [top, ...body, paint(bl + h.repeat(W - 2) + br, col)].join("\n");
}
export const CARD_MARK = "⁣";
