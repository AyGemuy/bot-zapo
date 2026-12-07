// Kartu & "pill" untuk log konsol: lebar mengikuti ukuran terminal saat ini (auto-resize), aman di pipe/pm2 (tanpa warna).

import * as consoleTheme from "./console-theme.js";

const ANSI = /\x1B\[[0-9;?]*[ -/]*[@-~]/g;
function ESCNAME(n) {
  return typeof n === "string" ? n : "white";
}
function strip(s) {
  return String(s).replace(ANSI, "");
}
function paint(s, name, extra = "") {
  return consoleTheme.fg(ESCNAME(name), s, /1/.test(extra));
}
function badge(s, name) {
  return consoleTheme.chip(ESCNAME(name), s);
}

// Banyak panel web hosting (dashboard VPS/bot) menjalankan proses dalam pty yang kolomnya dipatok ke default
// (umumnya 80) dan TIDAK PERNAH mengirim resize meski layar aslinya jauh lebih sempit (khususnya di HP) —
// akibatnya baris log "kelewat"/terpotong di tengah kata karena panel itu sendiri yang memaksa wrap. Kalau kolom
// yang dilaporkan masih persis default (80), itu tidak bisa dipercaya → pakai lebar aman. Kalau sudah pernah
// di-resize ke nilai lain, berarti panelnya memang melaporkan ukuran asli → dipakai apa adanya.
// Override manual: env CONSOLE_WIDTH=<n>.
const SAFE_DEFAULT_WIDTH = 46;
function envWidth() {
  const n = parseInt(process.env.CONSOLE_WIDTH || "", 10);
  return Number.isFinite(n) && n > 0 ? n : null;
}
function termWidth(min = 44, max = 110) {
  const reported = process.stdout.columns;
  const cols = envWidth() ?? (reported && reported !== 80 ? reported : SAFE_DEFAULT_WIDTH);
  return Math.max(min, Math.min(cols, max));
}

function vlen(s) {
  return [...strip(s)].length;
} // lebar tampilan sederhana (emoji ±1)
/** Potong teks POLOS ke `n` kolom (tanpa menjaga warna — dipakai utk tag/label yg memang tanpa ANSI). */
function clip(s, n) {
  const a = [...strip(s)];
  return a.length > n ? a.slice(0, Math.max(0, n - 1)).join("") + "…" : a.join("");
}

/**
 * Potong teks yang MUNGKIN mengandung kode ANSI ke `n` kolom tampilan, sambil mempertahankan warnanya
 * (dibanding `clip()` yang membuang semua warna). Kode escape tidak dihitung sebagai lebar. Menutup dengan
 * reset warna kalau terpotong di tengah segmen berwarna, agar warna tidak "bocor" ke teks berikutnya.
 */
function clipAnsi(s, n) {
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
function wrapWords(text, n) {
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

/**
 * Bungkus teks yang MUNGKIN berwarna (ANSI) ke baris sepanjang maks `n` kolom pada batas kata — tidak ada yang dipotong.
 * Warna yang aktif di akhir sebuah baris ditutup (reset) lalu dibuka lagi di awal baris berikutnya, jadi tidak bocor
 * dan tidak hilang. Kata tunggal yang lebih panjang dari `n` dipecah per karakter. "\n" eksplisit dihormati.
 */
function wrapAnsi(input, n) {
  n = Math.max(4, n | 0);
  const lines = [];
  let cur = "",
    len = 0,
    active = "",
    fresh = true;
  function brk() {
    lines.push(
      cur.replace(/[ \t]+(?=(?:\x1B\[[0-9;?]*[ -/]*[@-~])*$)/, "") + (active ? "\x1b[0m" : "")
    );
    cur = active;
    len = 0;
    fresh = true;
  }
  const TOK = /(\x1B\[[0-9;?]*[ -/]*[@-~])|(\n)|([ \t]+)|([^\s\x1B]+)/g;
  let m;
  while ((m = TOK.exec(String(input)))) {
    const [tok, ansi, nl, sp, word] = m;
    if (ansi) {
      cur += tok;
      if (/m$/.test(tok)) active = /^\x1B\[0?m$/.test(tok) ? "" : active + tok;
    } else if (nl) brk();
    else if (sp) {
      if (fresh && lines.length) continue; // spasi di awal baris lanjutan dibuang
      if (len + tok.length > n) brk();
      else ((cur += tok), (len += tok.length), (fresh = false));
    } else {
      let w = [...word];
      if (len + w.length > n && len > 0) brk();
      while (w.length > n - len) {
        const room = Math.max(1, n - len);
        cur += w.slice(0, room).join("");
        w = w.slice(room);
        brk();
      }
      cur += w.join("");
      len += w.length;
      fresh = false;
    }
  }
  if (cur.replace(/\x1B\[[0-9;?]*[ -/]*[@-~]/g, "") !== "" || !lines.length) lines.push(cur);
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
function tagColor(tag) {
  return (
    TAGS[
      String(tag)
        .split(/[\s_-]/)[0]
        .toUpperCase()
    ] || "cyan"
  );
}

/** Pill log: `14:02:11 │ TAG  pesan…` — pesan panjang dibungkus ke baris berikutnya (sesuai lebar terminal), tidak dipotong. */
function pill({ time, tag, text, level = "info" }) {
  const W = termWidth(40, 160),
    tagTxt = String(tag).toUpperCase();
  const lead = `${time} │ ${tagTxt} `;
  const room = Math.max(
    10,
    W - vlen(lead) - 3 - (level === "error" ? 6 : level === "warn" ? 7 : 0)
  );
  const lv = { error: "red", warn: "yellow", ok: "green", info: "white" }[level] || "white";
  const lines = String(text)
    .split("\n")
    .flatMap(l => wrapAnsi(l, room));
  const pad = " ".repeat(vlen(time)) + paint(" │ ", "gray") + " ".repeat(vlen(tagTxt) + 3);
  // warn/error: isi pesan diberi LATAR (tint) agar menonjol; info/ok: teks berwarna biasa
  function body(t) {
    return level === "error" || level === "warn" ? consoleTheme.tint(lv, t) : paint(t, lv);
  }
  const lvChip =
    level === "error"
      ? badge("ERR", "red") + " "
      : level === "warn"
        ? badge("WARN", "yellow") + " "
        : "";
  return (
    `${paint(time, "gray")} ${paint("│", "gray")} ${badge(tagTxt, tagColor(tag))} ${lvChip}${body(lines[0])}` +
    lines
      .slice(1)
      .map(l => `\n${pad}${body(l)}`)
      .join("")
  );
}

/**
 * Baris log tanpa bingkai. layout "tab": waktu⇥TAG⇥pesan (kolom pada tab-stop 8) · "flat": kolom rata dengan spasi.
 * Baris pesan panjang dibungkus (bukan dipotong) dan baris lanjutan sejajar dengan kolom pesan.
 */
function line({ time, tag, text, level = "info", layout = "flat", indent = 2 }) {
  const W = termWidth(40, 160);
  const tagTxt = String(tag)
    .toUpperCase()
    .slice(0, layout === "tab" ? 7 : 8);
  const lead = layout === "tab" ? 24 : vlen(time) + 2 + 8 + 2;
  const room = Math.max(10, W - lead - Math.max(0, indent - 2));
  const lv = { error: "red", warn: "yellow", ok: "green", info: "white" }[level] || "white";
  const lines = String(text)
    .split("\n")
    .flatMap(l => wrapAnsi(l, room));
  const head =
    layout === "tab"
      ? `${paint(time, "gray")}\t${paint(tagTxt, tagColor(tag))}\t`
      : `${paint(time, "gray")}  ${paint(tagTxt.padEnd(8), tagColor(tag))}  `;
  const pad = layout === "tab" ? "\t\t" : " ".repeat(lead);
  return (
    head +
    paint(lines[0], lv) +
    lines
      .slice(1)
      .map(l => `\n${pad}${" ".repeat(Math.max(0, indent - 2))}${paint(l, lv)}`)
      .join("")
  );
}

/** Kartu berbingkai: judul (tag + waktu) + baris isi; baris panjang dibungkus (ANSI-aman) ke baris berikutnya, tanpa pernah melebihi lebar. */
function card({ time, tag, color, rows = [] }) {
  const W = termWidth(44, 100),
    inner = W - 4,
    [tl, tr, bl, br, h, v] = consoleTheme.getConsoleTheme().box;
  const col = color || tagColor(tag);
  const head = ` ${badge(String(tag).toUpperCase(), col)} ${paint(time, "gray")} `;
  const fill = Math.max(0, W - 3 - vlen(head));
  const top = paint(tl + h, col) + head + paint(h.repeat(fill) + tr, col);
  // baris yang kepanjangan dibungkus (bukan dipotong) agar semua isi tetap terbaca penuh
  const body = rows
    .flatMap(r => wrapAnsi(r.ansi ?? r, inner))
    .map(
      t => paint(v + " ", col) + t + " ".repeat(Math.max(0, inner - vlen(t))) + paint(" " + v, col)
    );
  return [top, ...body, paint(bl + h.repeat(W - 2) + br, col)].join("\n");
}
const CARD_MARK = "⁣";

export {
  strip,
  paint,
  badge,
  termWidth,
  clip,
  clipAnsi,
  wrapWords,
  wrapAnsi,
  tagColor,
  pill,
  line,
  card,
  CARD_MARK
};
