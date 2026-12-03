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
  const hold = m => {
    keep.push(m);
    return `\u0000${keep.length - 1}\u0000`;
  };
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
const isShout = s => {
  const letters = s.replace(/[^\p{L}]/gu, "");
  return (
    letters.length > 6 && letters === letters.toUpperCase() && letters !== letters.toLowerCase()
  );
};
// huruf berspasi "J U D U L" → "Judul" (pola judul lama; dipakai juga bila tema memilih gaya polos)
export const unspace = s =>
  /^(\S )+\S?(  (\S )+\S?)*$/.test(s)
    ? s
        .split("  ")
        .map(w => w.replace(/ /g, ""))
        .join(" ")
    : s;

/**
 * Rapikan teks:
 *  - markdown → sintaks WhatsApp: **x**→*x*, __x__→_x_, ~~x~~→~x~, "# Judul"→*Judul*, [teks](url)→teks: url
 *  - judul KAPITAL SEMUA dalam *…* dijadikan Huruf Awal Besar; emoji dobel di ujung judul dibuang
 *  - tanda baca berulang diringkas (!!! → !, ..... → …), garis dekorasi kepanjangan dibatasi
 *  - spasi di ujung baris dibuang; baris kosong beruntun maksimal satu
 * Blok kode (``` ```), `kode`, dan URL tidak pernah disentuh.
 */
export function tidyWaText(input) {
  if (typeof input !== "string" || !input) return input;
  return outsideProtected(input.replace(/\r\n?/g, "\n"), t => {
    t = t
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
      .replace(/([─━═▬▭_=\-*~·•])\1{19,}/g, (_, c) => c.repeat(14)) // garis dekorasi kepanjangan
      .replace(/[ \t]+$/gm, "")
      .replace(/\n{3,}/g, "\n\n");
    return t.replace(/^\n+/, "").replace(/\n+$/, "");
  });
}
