// Identitas bot (nama, footer, watermark, author) dan pesan standar (config.msg) dari SATU sumber.
// Dashboard › Profil mengubah nama/footer → semua turunan (judul, watermark, footer tombol) ikut berubah.
import { app } from "./state.js";
const cfg = () => app.config || {};
export const brandName = () => String(cfg().name || "Bot").trim() || "Bot";
export const brandFooter = sub => {
  if (sub) return `${brandName()} • ${sub}`;
  return cfg().footer || `${brandName()} • Multi-Device`;
};
export const brandWatermark = () => cfg().watermark || `© ${brandName()}`;
export const brandAuthor = () => ({
  name: cfg().author?.name || brandName(),
  number: String(cfg().author?.number || ""),
  url: cfg().author?.url || (cfg().author?.number ? `https://wa.me/${cfg().author.number}` : "")
});
// "Wudysoft • Armory" / "– wudysoft • Shop" yang ditulis keras di plugin → mengikuti nama bot saat ini (kapitalisasi seragam).
const LEGACY = /^(\s*[–-]\s*)?wudysoft(?=\s*[•·|]|\s*$)/i;
export function normalizeFooter(f) {
  if (typeof f !== "string" || !f) return f;
  const name = brandName();
  return f.replace(LEGACY, (_, dash = "") => `${dash}${name}`);
}
/** Turunkan field config lain dari profil dashboard (nama/footer). */
export function applyBrand(profile = {}) {
  const c = cfg();
  if (!Object.keys(c).length) return;
  if (profile.name) {
    c.watermark = `© ${profile.name}`;
    (c.utils ||= {}).title = `– ${profile.name} • assistant`;
    (c.sticker ||= {}).packname = profile.name;
  }
  if (profile.footer) (c.utils ||= {}).footer = profile.footer;
}

/* ---------- pesan standar bot (dapat diubah lewat app.config.msg) ---------- */
// Judul "–  *H U R U F  B E R S P A S I*" sengaja dipertahankan: pola itu ikut tema aktif.
export const MSG_DEFAULTS = {
  wait: "⏳ _Sedang diproses, mohon tunggu…_",
  success: "✅ Permintaan berhasil diproses.",
  owner: "–  *A C C E S S  D E N I E D*\n\nPerintah ini khusus *Owner Bot*.",
  premium:
    "–  *P R E M I U M  O N L Y*\n\nFitur ini khusus pengguna *Premium*.\n_Info upgrade: ```{prefix}owner```_",
  group: "–  *G R O U P  O N L Y*\n\nPerintah ini hanya bisa dipakai di *grup*.",
  private: "–  *P R I V A T E  C H A T*\n\nPerintah ini hanya bisa dipakai di *chat pribadi*.",
  admin: "–  *A D M I N  O N L Y*\n\nPerintah ini khusus *admin grup*.",
  botAdmin:
    "–  *B O T  N O T  A D M I N*\n\nJadikan bot *admin grup* dulu agar fitur ini bisa dipakai.",
  unreg:
    "–  *U N R E G I S T E R E D*\n\nKamu belum terdaftar.\nDaftar dulu: ```{prefix}register <nama>```",
  limit:
    "–  *O U T  O F  L I M I T*\n\nLimit harian kamu habis.\n_Reset otomatis setiap pukul 00.00 WIB._",
  nsfw: "–  *N S F W  D I S A B L E D*\n\nMode NSFW (+18) belum aktif di grup ini.\n_Minta admin grup untuk mengaktifkannya._",
  banned:
    "–  *B A N N E D*\n\nAkses kamu ditangguhkan.\n\n┌  ◦  *Alasan* : {reason}\n└  ◦  *Banding* : hubungi owner",
  maintenance:
    "–  *M A I N T E N A N C E*\n\nSistem sedang dalam pemeliharaan.\n_Coba lagi beberapa saat lagi._",
  error: "–  *E R R O R*\n\nTerjadi kesalahan saat memproses perintah.\n_Coba lagi sebentar lagi._",
  invalid: "–  *E R R O R*\n\nPlugin *{cmd}* tidak valid."
};
/** Ambil pesan standar: config.msg[key] bila diisi, jika tidak bawaan. Placeholder: {prefix} {reason} {cmd} {user}. */
export function botMsg(key, vars = {}) {
  const raw = cfg().msg?.[key];
  const t = typeof raw === "string" && raw.trim() ? raw : MSG_DEFAULTS[key] || "";
  return t.replace(/\{(\w+)\}/g, (m, k) =>
    vars[k] != null ? String(vars[k]) : k === "prefix" ? "." : m
  );
}
