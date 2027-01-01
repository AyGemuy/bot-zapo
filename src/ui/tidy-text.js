// Perapian akhir SEMUA teks keluar (satu tempat): spasi & tab seragam, baris tidak renggang,
// markdown asing → syntax WhatsApp (_miring_ *tebal* ~coret~ ```kode```), dan bingkai ┌ │ └ rata.
// Dipasang di core/custom.js › textStyler, jadi berlaku untuk balasan plugin, caption, dan pesan sistem.

import { standardize } from "@/ui/text-standard.js";

/** baris yang diawali glyph bingkai — spasinya sudah baku, jangan dirapatkan */
const BOX = /^[ \t]*[┌├│└╭╰┊乂▸◆◦]/;
const CODE_FENCE = /```[\s\S]*?```/g;

/** Lindungi blok kode & URL supaya isinya tidak diubah. */
function keep(text, store) {
  return text
    .replaceAll(CODE_FENCE, m => {
      store.push(m);
      return `\u0000${store.length - 1}\u0000`;
    })
    .replaceAll(/https?:\/\/\S+/g, m => {
      store.push(m);
      return `\u0000${store.length - 1}\u0000`;
    });
}

function restore(text, store) {
  return text.replaceAll(/\u0000(\d+)\u0000/g, (_, i) => store[+i] ?? "");
}

/** Rata kiri baris bingkai: "┌ ◦" → "┌  ◦  ", "│ ◦" → "│  ◦  ". */
function tidyBoxes(text) {
  return text
    .replaceAll(/^([ \t]*)([┌├│└])(?!\u2063)[ \t]*◦[ \t]*/gm, "$1$2  ◦  ")
    .replaceAll(/^([ \t]*)([┌├│└])(?![\u2063◦])[ \t]{2,}/gm, "$1$2  ")
    .replaceAll(/^([ \t]*)([┌├│└])[ \t]+(?=\S)/gm, "$1$2  ");
}

/**
 * Rapikan teks keluar.
 * @param {string} input teks balasan
 * @param {{tight?: boolean}} [o] tight=false → spasi ganda pada prosa dibiarkan
 */
function polish(input, { tight = true, standard = true } = {}) {
  if (typeof input !== "string" || !input) return input;
  const store = [];
  let t = keep(input.replaceAll(/\r\n?/g, "\n"), store);

  // 1) tab & spasi di ujung baris
  t = t.replaceAll(/\t/g, "  ").replaceAll(/[ \u00a0]+$/gm, "");

  // 2) markdown asing → WhatsApp
  t = t
    .replaceAll(/\*\*(?=\S)([^*\n]+?)(?<=\S)\*\*/g, "*$1*")
    .replaceAll(/(?<![\w_])__(?=\S)([^_\n]+?)(?<=\S)__(?![\w_])/g, "_$1_")
    .replaceAll(/~~(?=\S)([^~\n]+?)(?<=\S)~~/g, "~$1~")
    .replaceAll(/^[ \t]*#{1,6}[ \t]+(?=\S)(.+?)[ \t#]*$/gm, "*$1*")
    .replaceAll(/^[ \t]*[-+][ \t]+(?=\S)/gm, "▸ "); // bullet markdown → bullet bot

  // 3) bingkai rata
  t = tidyBoxes(t);

  // 4) baris kosong: maksimal satu, tidak ada di awal/akhir
  t = t
    .replaceAll(/\n{3,}/g, "\n\n")
    .replace(/^\n+/, "")
    .replace(/\n+$/, "");

  // 4b) judul bot selalu "–  *J U D U L*" (dua spasi) supaya dikenali bingkai & tema
  t = t.replace(/^([ \t]*)–[ \t]{1,3}(\*[^*\n]+\*)/gm, "$1–  $2");

  // 5) judul "–  *J U D U L*" selalu diikuti satu baris kosong
  t = t.replace(/^([ \t]*–[ \t]{1,3}\*[^*\n]+\*)[ \t]*\n(?=\S)/gm, "$1\n\n");

  // 6) prosa: spasi ganda dirapatkan (kecuali baris bingkai & baris menjorok)
  if (tight)
    t = t
      .split("\n")
      .map(l =>
        BOX.test(l) || /^ {2,}/.test(l) || /^[ \t]*–[ \t]+\*/.test(l)
          ? l
          : l.replaceAll(/(?<=\S)[ ]{2,}(?=\S)/g, " ")
      )
      .join("\n");

  // 7) standar penulisan: backtick perintah/nilai teknis, kolom "Label : nilai" rata, butir seragam
  if (standard) {
    try {
      t = standardize(t);
    } catch {
      /* gaya standar gagal → teks tetap rapi dari langkah sebelumnya */
    }
  }

  return restore(t, store).trim();
}

export { polish, tidyBoxes };
