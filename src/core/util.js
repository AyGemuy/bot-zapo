// Muat modul berat hanya saat pertama dipakai (RSS lebih kecil saat boot): proxy ke require() yang ditunda.
import { createRequire } from "node:module";
const req = createRequire(import.meta.url);
function lazyRequire(name, pick) {
  let mod;
  function load() {
    return (mod ??= pick ? req(name)[pick] : req(name));
  }
  return new Proxy(function () {}, {
    get(_, k) {
      return k === "__esModule" ? false : Reflect.get(Object(load()), k);
    },
    apply(_, t, a) {
      return Reflect.apply(load(), t, a);
    },
    construct(_, a) {
      return Reflect.construct(load(), a);
    },
    has(_, k) {
      return k in Object(load());
    }
  });
}

// Penata teks keluar (tema + font + rapikan sintaks) yang dipakai bersama oleh jalur teks/caption (core/wa/send.js)
// dan pesan tombol (core/msg-builder.js). Modul terpisah agar tidak ada impor melingkar.
let styler = null;
function registerStyler(fn) {
  styler = typeof fn === "function" ? fn : null;
}
/** Tata teks dengan tema aktif. Aman: gagal / bukan string → teks asli. */
function styleOutgoing(text) {
  if (!styler || typeof text !== "string" || !text) return text;
  try {
    const out = styler(text);
    return typeof out === "string" ? out : text;
  } catch {
    return text;
  }
}

export { lazyRequire, registerStyler, styleOutgoing };
