// Perapian teks keluar agar selalu memakai sintaks WhatsApp yang benar dan tidak berlebihan.
// Dipasang di lapisan kirim lewat core/custom.js → textStyler (sebelum tema & font), jadi berlaku untuk
// semua plugin tanpa mengubah satu per satu. Lewati dengan { noStyle: true }.
//
// Sintaks WhatsApp: *tebal*  _miring_  ~coret~  ```monospace```  `kode`  > kutipan  * / - daftar
const CODE = /```[\s\S]*?```|`[^`\n]+`/g;
const URL_RE = /https?:\/\/[^\s)]+/g;

/** Jalankan `fn` hanya pada bagian teks di luar blok kode & URL (yang dilindungi diganti placeholder). */
function outsideProtected(text, fn) {
  const keep = [];
  function hold(m) {
    keep.push(m);
    return `\u0000${keep.length - 1}\u0000`;
  }
  const masked = text.replace(CODE, hold).replace(URL_RE, hold);
  return fn(masked).replace(/\u0000(\d+)\u0000/g, (_, i) => keep[+i]);
}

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
function titleCase(s) {
  return s
    .split(/(\s+)/)
    .map((w, i) => {
      const letters = w.replace(/[^\p{L}]/gu, "");
      if (!letters) return w;
      if (i > 0 && SMALL.has(w.toLowerCase())) return w.toLowerCase();
      if (letters.length <= 3 || ACRONYMS.has(letters)) return w;
      return w.toLowerCase().replace(/^(\P{L}*)(\p{L})/u, (_, a, b) => a + b.toUpperCase());
    })
    .join("");
}
function isShout(s) {
  const letters = s.replace(/[^\p{L}]/gu, "");
  return (
    letters.length > 6 && letters === letters.toUpperCase() && letters !== letters.toLowerCase()
  );
}
// huruf berspasi "J U D U L" → "Judul" (pola judul lama; dipakai juga bila tema memilih gaya polos)
function unspace(s) {
  return /^(\S )+\S?(  (\S )+\S?)*$/.test(s)
    ? s
        .split("  ")
        .map(w => w.replace(/ /g, ""))
        .join(" ")
    : s;
}

// ── keterbacaan teks panjang ──
const STRUCT = /^\s*(?:[┌│└├╭╰┏┣┗║╔╚▌┃•◦▪▸››\-*>#]|\d+[.)]\s|`{1,3}|\u0000|[–—]\s{1,2}\*)/u; // daftar/kotak/kutipan/kode/judul: bukan prosa
const SENTENCE = /(?<=[.!?…])\s+(?=[\p{Lu}\p{N}"“'‘*_(])/u;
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
const LABEL = /^\*[^*\n]{2,45}:?\*$/; // baris yang hanya berisi label tebal: "*Syarat:*"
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
    const prev = out[out.length - 1];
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
  return outsideProtected(input.replace(/\r\n?/g, "\n"), t => {
    t = t
      // judul "– *J U D U L*" (satu spasi) → bentuk baku "–  *J U D U L*" yang dikenali tema (satu baris utuh saja)
      .replace(/^([ \t]*)–[ \t]{1,3}(\*[^*\n]+\*)[ \t]*$/gm, "$1–  $2")
      // markdown umum yang dibawa AI / pustaka lain
      .replace(/\*\*(?=\S)([^*\n]+?)(?<=\S)\*\*/g, "*$1*")
      .replace(/(?<![\w_])__(?=\S)([^_\n]+?)(?<=\S)__(?![\w_])/g, "_$1_")
      .replace(/~~(?=\S)([^~\n]+?)(?<=\S)~~/g, "~$1~")
      .replace(
        /^[ \t]*#{1,6}[ \t]+(?=\p{L})(.+?)[ \t#]*$/gmu,
        (_, h) => `*${h.replace(/\*/g, "")}*`
      )
      .replace(/\[([^\]\n]+)\]\((\u0000\d+\u0000)\)/g, "$1: $2"); // URL sudah dilindungi (placeholder)
    // judul "[emoji] *TEKS KAPITAL* [emoji]" → tidak berteriak, emoji tidak dobel
    t = t.replace(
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
      .replace(/([!?])\1{2,}/g, "$1") // !!! → !
      .replace(/\.{4,}/g, "…")
      .replace(/^([ \t]*)([─━═▬▭_=\-*~·•])\2{19,}[ \t]*$/gm, (_, sp, c) => sp + c.repeat(14)) // garis pemisah kepanjangan (baris utuh; sisi kotak ┗━━┛ tidak disentuh)
      .replace(/[ \t]+$/gm, "")
      .replace(/\n{3,}/g, "\n\n");
    return readable(t.replace(/^\n+/, "").replace(/\n+$/, ""));
  });
}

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
const KV = /^((?:\p{Extended_Pictographic}️?\s*)?[\p{L}][\p{L}\p{N} /._-]{0,23}?)\s*:\s+(\S.*)$/u;
function kvRow(label, val) {
  const emoji = label.match(/^(\p{Extended_Pictographic}️?)\s*/u);
  const name = label
    .replace(/^(\p{Extended_Pictographic}️?)\s*/u, "")
    .replace(/\*/g, "")
    .trim();
  return `${emoji ? emoji[1] + " " : ""}*${name}* : ${val.trim()}`;
}
function box(rows) {
  return rows
    .map((r, i) => `${i === 0 ? "┌" : i === rows.length - 1 ? "└" : "│"} ◦ ${r}`)
    .join("\n");
}

function structureWaText(input) {
  if (typeof input !== "string") return input;
  const text = input.replace(/\r\n?/g, "\n").trim();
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
  if (st && !/(^|\n)\s*[^\n]*\n\s*\n/.test(head)) {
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

export { unspace, tidyWaText, structureWaText };
