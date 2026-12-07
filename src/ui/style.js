// Penata gaya teks terpusat: SEMUA balasan plugin (teks/caption) disesuaikan dengan tema aktif + gaya font dari dashboard,
// tanpa perlu mengubah 400+ plugin. Dipasang sekali di lapisan kirim (core/wa/send.js → setTextStyler).

import { AsyncLocalStorage } from "node:async_hooks";

import * as waFormat from "./wa-format.js";

const als = new AsyncLocalStorage();
/** Jalankan fn dengan konteks gaya (kategori perintah) agar tema/font per-kategori bisa dipilih saat teks keluar. */
function runWithStyle(store, fn) {
  return als.run(store, fn);
}
function currentStyle() {
  return als.getStore() || {};
}
function range(start, n = 26) {
  return Array.from({ length: n }, (_, i) => String.fromCodePoint(start + i));
}
function mapFrom(up, lo, dg) {
  const m = new Map();
  [...up].forEach((c, i) => m.set(String.fromCharCode(65 + i), c));
  [...lo].forEach((c, i) => m.set(String.fromCharCode(97 + i), c));
  if (dg) [...dg].forEach((c, i) => m.set(String(i), c));
  return m;
}
function fromBase(U, L, D) {
  return mapFrom(range(U), range(L), D ? range(D, 10) : null);
}
const SMALLCAPS = "ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ";
const FONTS = {
  normal: { name: "Normal", map: null },
  bold: { name: "𝐁𝐨𝐥𝐝 Serif", map: fromBase(0x1d400, 0x1d41a, 0x1d7ce) },
  italic: {
    name: "𝐼𝑡𝑎𝑙𝑖𝑐 Serif",
    map: (() => {
      const m = fromBase(0x1d434, 0x1d44e);
      m.set("h", "ℎ");
      return m;
    })()
  },
  bolditalic: { name: "𝑩𝒐𝒍𝒅 𝑰𝒕𝒂𝒍𝒊𝒄", map: fromBase(0x1d468, 0x1d482) },
  sans: { name: "𝖲𝖺𝗇𝗌", map: fromBase(0x1d5a0, 0x1d5ba, 0x1d7e2) },
  sansbold: { name: "𝗦𝗮𝗻𝘀 𝗕𝗼𝗹𝗱", map: fromBase(0x1d5d4, 0x1d5ee, 0x1d7ec) },
  sansitalic: { name: "𝘚𝘢𝘯𝘴 𝘐𝘵𝘢𝘭𝘪𝘤", map: fromBase(0x1d608, 0x1d622) },
  mono: { name: "𝙼𝚘𝚗𝚘", map: fromBase(0x1d670, 0x1d68a, 0x1d7f6) },
  script: { name: "𝓢𝓬𝓻𝓲𝓹𝓽", map: fromBase(0x1d4d0, 0x1d4ea) },
  gothic: { name: "𝕲𝖔𝖙𝖍𝖎𝖈", map: fromBase(0x1d56c, 0x1d586) },
  double: { name: "𝕕𝕠𝕦𝕓𝕝𝕖", map: fromBase(0x1d538, 0x1d552, 0x1d7d8) },
  smallcaps: {
    name: "ꜱᴍᴀʟʟ ᴄᴀᴘꜱ",
    map: (() => {
      const m = new Map();
      [...SMALLCAPS].forEach((c, i) => {
        m.set(String.fromCharCode(97 + i), c);
        m.set(String.fromCharCode(65 + i), c);
      });
      return m;
    })()
  },
  fullwidth: {
    name: "ＦｕｌｌＷｉｄｔｈ",
    map: (() => {
      const m = new Map();
      for (let i = 33; i < 127; i++) m.set(String.fromCharCode(i), String.fromCharCode(i + 0xfee0));
      return m;
    })()
  },
  bubble: {
    name: "ⓑⓤⓑⓑⓛⓔ",
    map: (() => {
      const m = new Map();
      for (let i = 0; i < 26; i++) {
        m.set(String.fromCharCode(65 + i), String.fromCodePoint(0x24b6 + i));
        m.set(String.fromCharCode(97 + i), String.fromCodePoint(0x24d0 + i));
      }
      return m;
    })()
  }
};
const FONT_IDS = Object.keys(FONTS);
// Teks yang TIDAK boleh diubah: blok kode, URL, mention, perintah (.menu), placeholder, nomor/ID panjang, format JID.
const PROTECT =
  /```[\s\S]*?```|`[^`\n]+`|https?:\/\/\S+|\S+@(?:s\.whatsapp\.net|g\.us|lid)\b|@\d+|[.!#/][a-zA-Z]\w*|\{\w+\}|\b[\w.-]+\.(?:jpe?g|png|webp|mp[34]|pdf|zip|js|json|txt)\b|\w*\d{6,}\w*/g;
function applyFont(text, fontId) {
  const f = FONTS[fontId]?.map;
  if (!f || !text) return text;
  function conv(s) {
    return [...s].map(c => f.get(c) ?? c).join("");
  }
  let out = "",
    last = 0,
    m;
  PROTECT.lastIndex = 0;
  while ((m = PROTECT.exec(text))) {
    out += conv(text.slice(last, m.index)) + m[0];
    last = m.index + m[0].length;
  }
  return out + conv(text.slice(last));
}
// ├ (cabang pohon) mengikuti tema: │→├  ┃→┣  ║→╠ ; karakter lain dipakai apa adanya
const BRANCH = { "│": "├", "┃": "┣", "║": "╠", "┊": "┊", "▌": "▌" };
function plainTitle(t) {
  return waFormat
    .unspace(t.trim())
    .toLowerCase()
    .replace(/(^|\s)(\S)/g, (_, a, b) => a + b.toUpperCase());
}
function renderTitle(sp, t, th) {
  const plain = plainTitle(t);
  const body = th.titleStyle === "spaced" ? t : th.titleStyle === "bold" ? `*${plain}*` : plain;
  return `${sp}${th.dash ? th.dash + "  " : ""}${th.titleStyle === "spaced" ? `*${body}*` : body}`;
}
/**
 * Ubah pola bawaan plugin menjadi gaya tema:
 *   judul  "–  *J U D U L*"  dan  "───  *J U D U L*  ───"
 *   kotak  "┌ │ ├ └  ◦  isi"  (spasi bebas)         bullet  "• isi"
 * Pola yang sama dipakai 340+ plugin, jadi satu fungsi ini menata semuanya.
 */
// Judul plugin: "–  *J U D U L*" (dua spasi, bebas teks setelahnya) ATAU "– *J U D U L*" (satu spasi) bila berdiri sendiri satu baris.
const TITLE_RE = /^([ \t]*)–(?:[ \t]{2}\*([^*\n]+)\*|[ \t]\*([^*\n]+)\*(?=[ \t]*$))/gm;
const RAIL_BOX = /[│┃║┊▌┆╎]/;
function themeSegment(text, th, mark, bul) {
  return (
    text
      .replace(TITLE_RE, (_, sp, t2, t1) => renderTitle(sp, t2 ?? t1, th))
      .replace(/^(\s*)[─━═]{2,}\s+\*([^*\n]+)\*\s+[─━═]{2,}[ \t]*$/gm, (_, sp, t) =>
        renderTitle(sp, t, th)
      )
      .replace(
        /^(\s*)([┌│└├])[ \t]+◦[ \t]+/gm,
        (_, sp, c) => `${sp}${mark[c]}${mark[c] ? "  " : ""}${bul}`
      )
      .replace(/^([ \t]*)([┌│└├])[ \t]+◦[ \t]*$/gm, (_, sp, c) => `${sp}${mark[c] || ""}`) // baris penutup kosong "└ ◦"
      // rel / cabang pohon tanpa ◦ ("│", "├ `--opsi`", "│  └ keterangan"): hanya karakter rel di awal baris yang mengikuti tema
      .replace(/^([ \t]*)([┌│└├])[ \t]*$/gm, (_, sp, c) =>
        RAIL_BOX.test(mark[c]) ? `${sp}${mark[c]}` : ""
      )
      .replace(/^([ \t]*)([┌│└├])(?=[ \t]+[^\s◦])/gm, (_, sp, c) =>
        mark[c] ? `${sp}${mark[c]}` : sp
      )
      .replace(/^(\s*)•[ \t]+(?=\S)/gm, (_, sp) => `${sp}${th.bullet ? th.bullet + "  " : "• "}`)
  );
}
function applyTheme(text, th) {
  if (!th || th.id === "classic" || !text) return text;
  const mark = {
    "┌": th.top,
    "│": th.mid,
    "└": th.end,
    "├": th.branch ?? BRANCH[th.mid] ?? th.mid
  };
  const bul = th.bullet ? `${th.bullet}  ` : "";
  // blok kode ``` ``` tidak disentuh (pohon direktori, JSON, dll.)
  return String(text)
    .split(/(```[\s\S]*?```)/g)
    .map((seg, i) => (i % 2 ? seg : themeSegment(seg, th, mark, bul)))
    .join("");
}
function styleText(text, { theme, font, tidy = true, structure = false } = {}) {
  if (typeof text !== "string" || !text) return text;
  const t = tidy ? waFormat.tidyWaText(text) : text;
  return applyFont(applyTheme(tidy && structure ? waFormat.structureWaText(t) : t, theme), font);
}
function sample(fontId) {
  return applyFont("Wudysoft Bot • Menu 2026", fontId);
}

export { runWithStyle, currentStyle, FONTS, FONT_IDS, applyFont, applyTheme, styleText, sample };
