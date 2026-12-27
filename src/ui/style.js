import { AsyncLocalStorage } from "node:async_hooks";
import { MARK, RAILS, frame } from "@/ui/frame.js";

// Penata gaya teks terpusat: SEMUA balasan plugin (teks/caption) disesuaikan dengan tema aktif + gaya font dari dashboard,
// tanpa perlu mengubah 400+ plugin. Dipasang sekali di lapisan kirim (core/wa/send.js → setTextStyler).

const als = new AsyncLocalStorage();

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

// ├ (cabang pohon) mengikuti tema: │→├  ┃→┣  ║→╠ ; karakter lain dipakai apa adanya
const BRANCH = { "│": "├", "┃": "┣", "║": "╠", "┊": "┊", "▌": "▌" };

/**
 * Ubah pola bawaan plugin menjadi gaya tema:
 *   judul  "–  *J U D U L*"  dan  "───  *J U D U L*  ───"
 *   kotak  "┌ │ ├ └  ◦  isi"  (spasi bebas)         bullet  "• isi"
 * Pola yang sama dipakai 340+ plugin, jadi satu fungsi ini menata semuanya.
 */
// Judul plugin: "–  *J U D U L*" (dua spasi, bebas teks setelahnya) ATAU "– *J U D U L*" (satu spasi) bila berdiri sendiri satu baris.
const TITLE_RE = /^([ \t]*)–(?:[ \t]{2}\*([^*\n]+)\*|[ \t]\*([^*\n]+)\*(?=[ \t]*$))/gm;

const RAIL_BOX = /[│┃║┊▌┆╎]/;

// Perapian teks keluar agar selalu memakai sintaks WhatsApp yang benar dan tidak berlebihan.
// Dipasang di lapisan kirim lewat core/custom.js → textStyler (sebelum tema & font), jadi berlaku untuk
// semua plugin tanpa mengubah satu per satu. Lewati dengan { noStyle: true }.
//
// Sintaks WhatsApp: *tebal*  _miring_  ~coret~  ```monospace```  `kode`  > kutipan  * / - daftar
const CODE = /```[\s\S]*?```|`[^`\n]+`/g;

const URL_RE = /https?:\/\/[^\s)]+/g;

// kata kapital semua → Huruf Awal Besar, kecuali singkatan (≤3 huruf atau daftar di bawah) dan kata sambung
const SMALL = new Set([
  "di",
  "ke",
  "dan",
  "atau",
  "yang",
  "dari",
  "untuk",
  "dengan",
  "pada",
  "ini",
  "itu"
]);

const ACRONYMS = new Set([
  "NSFW",
  "HTML",
  "JSON",
  "VOIP",
  "FAQ",
  "APK",
  "PDF",
  "DOCX",
  "XLSX",
  "PPTX",
  "MP3",
  "MP4",
  "GIF",
  "TTS",
  "URL",
  "QRIS",
  "RPG",
  "PVP",
  "PVE"
]);

// ── keterbacaan teks panjang ──
const STRUCT = /^\s*(?:[┌│└├╭╰┏┣┗║╔╚▌┃•◦▪▸››\-*>#]|\d+[.)]\s|`{1,3}|\u0000|[–—]\s{1,2}\*)/u; // daftar/kotak/kutipan/kode/judul: bukan prosa

const SENTENCE = /(?<=[.!?…])\s+(?=[\p{Lu}\p{N}"“'‘*_(])/u;

const LABEL = /^\*[^*\n]{2,45}:?\*$/; // baris yang hanya berisi label tebal: "*Syarat:*"

/* ───────── Penataan struktur otomatis ─────────
 * Pesan polos pendek dari plugin (satu kalimat status, atau daftar "Label: nilai") diubah ke kartu standar bot:
 *   – *J U D U L*          ← judul (mengikuti tema: spasi / tebal / polos, tanda "–" dll.)
 *   ┌ ◦ *Label* : nilai    ← kotak ┌ │ └ (mengikuti tema lewat applyTheme)
 * Hanya untuk teks yang memang polos & pendek; pesan yang sudah terstruktur (judul / kotak / kode panjang), daftar,
 * dan teks panjang (jawaban AI, menu, artikel) tidak disentuh. Idempoten.
 */
const STATUS = {
  "❌": ["E R R O R", "Gagal"],
  "⚠️": ["P E R I N G A T A N", "Perhatian"],
  "✅": ["B E R H A S I L", "Berhasil"],
  ℹ️: ["I N F O", "Informasi"],
  "🚫": ["D I T O L A K", "Ditolak"]
};

const HAS_STRUCT = /[┌└├╭╰┏┗╔╚]|^\s*[–—]\s{1,2}\*|^\s*[─━═]{3,}|^\s*[•▪▸]\s/m;

const KV = /^((?:\p{Extended_Pictographic}️?\s*)?[\p{L}][\p{L}\p{N} /._-]{0,23}?)\s*:\s+(\S.*)$/u;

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

function plainTitle(t) {
  return unspace(t.trim())
    .toLowerCase()
    .replaceAll(/(^|\s)(\S)/g, (_, a, b) => a + b.toUpperCase());
}

function renderTitle(sp, t, th) {
  const plain = plainTitle(t);
  const body = th.titleStyle === "spaced" ? t : th.titleStyle === "bold" ? `*${plain}*` : plain;
  return `${sp}${th.dash ? th.dash + "  " : ""}${th.titleStyle === "spaced" ? `*${body}*` : body}`;
}

function themeSegment(text, th, mark, bul) {
  return (
    text
      .replaceAll(TITLE_RE, (_, sp, t2, t1) => renderTitle(sp, t2 ?? t1, th))
      .replaceAll(/^(\s*)[─━═]{2,}\s+\*([^*\n]+)\*\s+[─━═]{2,}[ \t]*$/gm, (_, sp, t) =>
        renderTitle(sp, t, th)
      )
      .replaceAll(
        /^(\s*)([┌│└├])[ \t]+◦[ \t]+/gm,
        (_, sp, c) => `${sp}${mark[c]}${mark[c] ? "  " : ""}${bul}`
      )
      .replaceAll(/^([ \t]*)([┌│└├])[ \t]+◦[ \t]*$/gm, (_, sp, c) => `${sp}${mark[c] ?? ""}`) // baris penutup kosong "└ ◦"
      // pohon bersarang "│  └ keterangan" / "│  ├ opsi": rel DAN cabang dalamnya mengikuti tema
      .replaceAll(/^([ \t]*)([│])([ \t]+)([└├])(?=[ \t]+\S)/gm, (_, sp, r, gap, n) => {
        const rail = mark[r] && RAIL_BOX.test(mark[r]) ? mark[r] : "";
        return `${sp}${rail}${gap}${mark[n] || th.bullet || "•"}`;
      })
      // rel / cabang pohon tanpa ◦ ("│", "├ `--opsi`", "│  └ keterangan"): hanya karakter rel di awal baris yang mengikuti tema
      .replaceAll(/^([ \t]*)([┌│└├])[ \t]*$/gm, (_, sp, c) =>
        RAIL_BOX.test(mark[c]) ? `${sp}${mark[c]}` : ""
      )
      .replaceAll(/^([ \t]*)([┌│└├])(?=[ \t]+[^\s◦])/gm, (_, sp, c) =>
        mark[c] ? `${sp}${mark[c]}` : sp
      )
      .replaceAll(/^(\s*)•[ \t]+(?=\S)/gm, (_, sp) => `${sp}${th.bullet ? th.bullet + "  " : "• "}`)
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

function styleText(text, { theme, font, tidy = true, structure = false, message = null } = {}) {
  if (typeof text !== "string" || !text) return text;
  let t = tidy ? tidyWaText(text) : text;
  // 1) bingkai pesan (judul/status) sesuai gaya aktif, 2) sisanya dirapikan jadi kartu
  if (message) t = frame(t, message);
  if (tidy && structure && !t.includes(MARK)) {
    t = structText(t);
    if (message) t = frame(t, message);
  }
  return applyFont(t.includes(RAILS) ? t : applyTheme(t, theme), font);
}

function sample(fontId) {
  return applyFont("Wudysoft Bot • Menu 2026", fontId);
}

/** Jalankan `fn` hanya pada bagian teks di luar blok kode & URL (yang dilindungi diganti placeholder). */
function unprotected(text, fn) {
  const keep = [];
  function hold(m) {
    keep.push(m);
    return `\u0000${keep.length - 1}\u0000`;
  }
  const masked = text.replaceAll(CODE, hold).replaceAll(URL_RE, hold);
  return fn(masked).replaceAll(/\u0000(\d+)\u0000/g, (_, i) => keep[+i]);
}

function titleCase(s) {
  return s
    .split(/(\s+)/)
    .map((w, i) => {
      const letters = w.replaceAll(/[^\p{L}]/gu, "");
      if (!letters) return w;
      if (i > 0 && SMALL.has(w.toLowerCase())) return w.toLowerCase();
      if (letters.length <= 3 || ACRONYMS.has(letters)) return w;
      return w.toLowerCase().replace(/^(\P{L}*)(\p{L})/u, (_, a, b) => a + b.toUpperCase());
    })
    .join("");
}

function isShout(s) {
  const letters = s.replaceAll(/[^\p{L}]/gu, "");
  return (
    letters.length > 6 && letters === letters.toUpperCase() && letters !== letters.toLowerCase()
  );
}

// huruf berspasi "J U D U L" → "Judul" (pola judul lama; dipakai juga bila tema memilih gaya polos)
function unspace(s) {
  return /^(\S )+\S?(  (\S )+\S?)*$/.test(s)
    ? s
        .split("  ")
        .map(w => w.replaceAll(" ", ""))
        .join(" ")
    : s;
}

/** Paragraf prosa satu baris yang sangat panjang dipecah per kalimat (±260 huruf per paragraf). */
function splitDense(block, max = 260) {
  if (block.includes("\n") || block.length <= 320 || STRUCT.test(block)) return block;
  const parts = block.split(SENTENCE);
  if (parts.length < 3) return block;
  const out = [];
  let cur = "";
  for (const p of parts) {
    if (cur && cur.length + p.length + 1 > max) {
      out.push(cur);
      cur = p;
    } else cur = cur ? `${cur} ${p}` : p;
  }
  if (cur) out.push(cur);
  return out.join("\n\n");
}

/**
 * Pesan panjang lebih mudah dipindai:
 *  - paragraf prosa padat dipecah per kalimat
 *  - baris judul "–  *J U D U L*" selalu diikuti satu baris kosong
 *  - pada pesan panjang (≥ 700 huruf atau ≥ 16 baris) label tebal tunggal diberi jarak dari isi di atasnya
 */
function readable(t) {
  t = t
    .split(/\n{2,}/)
    .map(b => splitDense(b))
    .join("\n\n");
  const lines = t.split("\n");
  const long = t.length >= 700 || lines.length >= 16;
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    const prev = out.at(-1);
    if (
      long &&
      LABEL.test(l.trim()) &&
      prev !== undefined &&
      prev.trim() !== "" &&
      !/^\s*[–—]\s{1,2}\*/.test(prev)
    )
      out.push("");
    out.push(l);
    if (
      /^\s*–\s{2}\*[^*\n]+\*\s*$/.test(l) &&
      lines[i + 1] !== undefined &&
      lines[i + 1].trim() !== ""
    )
      out.push("");
  }
  return out.join("\n");
}

/**
 * Rapikan teks:
 *  - markdown → sintaks WhatsApp: **x**→*x*, __x__→_x_, ~~x~~→~x~, "# Judul"→*Judul*, [teks](url)→teks: url
 *  - judul KAPITAL SEMUA dalam *…* dijadikan Huruf Awal Besar; emoji dobel di ujung judul dibuang
 *  - tanda baca berulang diringkas (!!! → !, ..... → …), garis dekorasi kepanjangan dibatasi
 *  - spasi di ujung baris dibuang; baris kosong beruntun maksimal satu
 *  - teks panjang dibuat mudah dipindai (lihat readable)
 * Blok kode (``` ```), `kode`, dan URL tidak pernah disentuh.
 */
function tidyWaText(input) {
  if (typeof input !== "string" || !input) return input;
  return unprotected(input.replaceAll(/\r\n?/g, "\n"), t => {
    t = t
      // judul "– *J U D U L*" (satu spasi) → bentuk baku "–  *J U D U L*" yang dikenali tema (satu baris utuh saja)
      .replaceAll(/^([ \t]*)–[ \t]{1,3}(\*[^*\n]+\*)[ \t]*$/gm, "$1–  $2")
      // markdown umum yang dibawa AI / pustaka lain
      .replaceAll(/\*\*(?=\S)([^*\n]+?)(?<=\S)\*\*/g, "*$1*")
      .replaceAll(/(?<![\w_])__(?=\S)([^_\n]+?)(?<=\S)__(?![\w_])/g, "_$1_")
      .replaceAll(/~~(?=\S)([^~\n]+?)(?<=\S)~~/g, "~$1~")
      .replaceAll(
        /^[ \t]*#{1,6}[ \t]+(?=\p{L})(.+?)[ \t#]*$/gmu,
        (_, h) => `*${h.replaceAll("*", "")}*`
      )
      .replaceAll(/\[([^\]\n]+)\]\((\u0000\d+\u0000)\)/g, "$1: $2"); // URL sudah dilindungi (placeholder)
    // judul "[emoji] *TEKS KAPITAL* [emoji]" → tidak berteriak, emoji tidak dobel
    t = t.replaceAll(
      /^([ \t]*)((?:\p{Extended_Pictographic}\uFE0F?[ \t]*)?)\*([^*\n]{3,80})\*([ \t]*(?:\p{Extended_Pictographic}\uFE0F?[ \t]*)*)$/gmu,
      (m, sp, lead, body, tail) => {
        const spaced = unspace(body.trim());
        const text = isShout(spaced) ? titleCase(spaced) : spaced === body.trim() ? body : spaced;
        const keepTail = tail.trim() && !lead.trim() ? tail.trimEnd() : "";
        return `${sp}${lead}*${text.trim()}*${keepTail ? " " + keepTail.trim() : ""}`;
      }
    );
    // Emoji berulang sengaja TIDAK diringkas: dipakai papan game (mines, connect4) & hitungan ❤️⭐.
    t = t
      .replaceAll(/([!?])\1{2,}/g, "$1") // !!! → !
      .replaceAll(/\.{4,}/g, "…")
      .replaceAll(/^([ \t]*)([─━═▬▭_=\-*~·•])\2{19,}[ \t]*$/gm, (_, sp, c) => sp + c.repeat(14)) // garis pemisah kepanjangan (baris utuh; sisi kotak ┗━━┛ tidak disentuh)
      .replaceAll(/[ \t]+$/gm, "")
      .replaceAll(/\n{3,}/g, "\n\n");
    return readable(t.replace(/^\n+/, "").replace(/\n+$/, ""));
  });
}

function spaced(s) {
  return s
    .toUpperCase()
    .split(/\s+/)
    .map(w => [...w].join(" "))
    .join("  ");
}

function unbold(s) {
  return s.replace(/^\*([^*\n]+)\*$/, "$1").trim();
}

function kvRow(label, val) {
  const emoji = label.match(/^(\p{Extended_Pictographic}️?)\s*/u);
  const name = label
    .replace(/^(\p{Extended_Pictographic}️?)\s*/u, "")
    .replaceAll("*", "")
    .trim();
  return `${emoji ? emoji[1] + " " : ""}*${name}* : ${val.trim()}`;
}

function box(rows) {
  return rows
    .map((r, i) => `${i === 0 ? "┌" : i === rows.length - 1 ? "└" : "│"} ◦ ${r}`)
    .join("\n");
}

function structText(input) {
  if (typeof input !== "string") return input;
  const text = input.replaceAll(/\r\n?/g, "\n").trim();
  if (!text || text.length > 700 || HAS_STRUCT.test(text)) return input;
  // kode ``` dipertahankan di bawah kartu
  const fence = text.indexOf("```");
  const head = (fence >= 0 ? text.slice(0, fence) : text).trim();
  const tail = fence >= 0 ? text.slice(fence).trim() : "";
  if (!head || /(^|\n)\s*(\d+[.)]|[-*>])\s/.test(head)) return input; // daftar bernomor / kutipan: apa adanya
  const lines = head.split("\n").map(l => l.trim());
  if (lines.filter(Boolean).length > 8) return input;

  // 1) kalimat status berawalan emoji: "❌ Pesan…"
  const st = head.match(/^(❌|⚠️|✅|ℹ️|🚫)️?\s*(.+)$/su);
  // beberapa baris berpenanda ✅/❌ = checklist, biarkan apa adanya
  if (st && !/\n\s*(❌|⚠️|✅|ℹ️|🚫)/u.test(head) && !/(^|\n)\s*[^\n]*\n\s*\n/.test(head)) {
    const [title, status] = STATUS[st[1]] || STATUS["ℹ️"];
    const body = st[2]
      .split("\n")
      .map(l => unbold(l.trim()))
      .filter(Boolean);
    if (!body.length) return input;
    const rows = [`*Status* : ${status}`];
    body.forEach((l, i) => {
      const kv = l.match(KV);
      const one = tail && i === body.length - 1 ? l.replace(/:$/, "") : l; // "Gagal:" + blok kode → tanpa titik dua menggantung
      rows.push(kv ? kvRow(kv[1], kv[2]) : i === 0 ? `*Info* : ${one}` : one);
    });
    return `–  *${title}*\n\n${box(rows)}${tail ? "\n\n" + tail : ""}`;
  }
  // 2) daftar "Label: nilai" (≥ 2 baris), boleh diawali satu baris judul
  const ne = lines.filter(Boolean);
  let titleLine = null,
    body = ne;
  if (!KV.test(ne[0]) && ne[0].length <= 40 && !/[.!?:]$/.test(unbold(ne[0])) && ne.length > 2) {
    titleLine = unbold(ne[0])
      .replace(/^\p{Extended_Pictographic}️?\s*/u, "")
      .trim();
    body = ne.slice(1);
  }
  if (body.length < 2 || !body.every(l => KV.test(l))) return input;
  const rows = body.map(l => {
    const m = l.match(KV);
    return kvRow(m[1], m[2]);
  });
  return `${titleLine ? `–  *${spaced(titleLine)}*\n\n` : ""}${box(rows)}${tail ? "\n\n" + tail : ""}`;
}

export {
  runWithStyle,
  currentStyle,
  FONTS,
  FONT_IDS,
  applyFont,
  applyTheme,
  styleText,
  sample,
  unspace,
  tidyWaText,
  structText
};
