// Penata teks keluar (tema + font + rapikan sintaks) yang dipakai bersama oleh jalur teks/caption (core/wa/send.js)
// dan pesan tombol (core/msg-builder.js). Modul terpisah agar tidak ada impor melingkar.
let styler = null;
export const registerStyler = fn => {
  styler = typeof fn === "function" ? fn : null;
};
/** Tata teks dengan tema aktif. Aman: gagal / bukan string → teks asli. */
export function styleOutgoing(text) {
  if (!styler || typeof text !== "string" || !text) return text;
  try {
    const out = styler(text);
    return typeof out === "string" ? out : text;
  } catch {
    return text;
  }
}
