// Identitas bot (nama, footer, watermark, author) dan pesan standar (config.msg) dari SATU sumber.
// Dashboard › Profil mengubah nama/footer → semua turunan (judul, watermark, footer tombol) ikut berubah.
import { app } from "@/core/state.js";
function cfg() {
  return app.config || {};
}
function brandName() {
  return String(cfg().name || "Bot").trim() || "Bot";
}
function brandFooter(sub) {
  if (sub) return `${brandName()} • ${sub}`;
  return cfg().footer || `${brandName()} • Multi-Device`;
}
function brandWatermark() {
  return cfg().watermark || `© ${brandName()}`;
}
function brandAuthor() {
  return {
    name: cfg().author?.name || brandName(),
    number: String(cfg().author?.number || ""),
    url: cfg().author?.url || (cfg().author?.number ? `https://wa.me/${cfg().author.number}` : "")
  };
}
/* ---------- seberapa banyak merek tampil di pesan (bawaan: minimal) ---------- */
// footer   : footer bermerek ("nama • …") di pesan tombol. Footer berisi petunjuk milik fitur tidak disentuh.
// title    : judul + subjudul bermerek otomatis di header pesan tombol ("– nama • assistant" / "Bot Assistant").
// forwarded: label "Diteruskan" + nama saluran bot di setiap balasan.
const BRAND_DEFAULTS = Object.freeze({ footer: true, title: false, forwarded: false });
function brandSettings() {
  return { ...BRAND_DEFAULTS, ...(app.db?.custom?.brandOpts || {}) };
}
const FORWARD_KEYS = ["isForwarded", "forwardingScore", "forwardedNewsletterMessageInfo"];
/** Buang penanda "diteruskan dari saluran" dari contextInfo kecuali owner mengaktifkannya. */
function stripForwardBranding(ci) {
  if (!ci || typeof ci !== "object" || Array.isArray(ci) || brandSettings().forwarded) return ci;
  if (!FORWARD_KEYS.some(k => k in ci)) return ci;
  const out = { ...ci };
  for (const k of FORWARD_KEYS) delete out[k];
  return out;
}
// "Wudysoft • Armory" / "– wudysoft • Shop" yang ditulis keras di plugin → mengikuti nama bot saat ini (kapitalisasi seragam).
const LEGACY = /^(\s*[–-]\s*)?wudysoft(?=\s*[•·|]|\s*$)/i;
function esc(x) {
  return x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function isBrandFooter(f) {
  if (typeof f !== "string" || !f.trim()) return false;
  const t = f.trim();
  const c = cfg();
  if ([c.footer, c.utils?.footer, c.watermark].some(x => x && x.trim() === t)) return true;
  return LEGACY.test(t) || new RegExp(`^[–-]?\\s*${esc(brandName())}\\s*(?:[•·|]|$)`, "i").test(t);
}
function normalizeFooter(f) {
  if (typeof f !== "string" || !f) return f;
  if (!brandSettings().footer && isBrandFooter(f)) return "";
  const name = brandName();
  return f.replace(LEGACY, (_, dash = "") => `${dash}${name}`);
}
/** Turunkan field config lain dari profil dashboard (nama/footer). */
function applyBrand(profile = {}) {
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
const MSG_DEFAULTS = {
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
function botMsg(key, vars = {}) {
  const raw = cfg().msg?.[key];
  const t = typeof raw === "string" && raw.trim() ? raw : MSG_DEFAULTS[key] || "";
  return t.replace(/\{(\w+)\}/g, (m, k) =>
    vars[k] != null ? String(vars[k]) : k === "prefix" ? "." : m
  );
}

export {
  brandName,
  brandFooter,
  brandWatermark,
  brandAuthor,
  BRAND_DEFAULTS,
  brandSettings,
  stripForwardBranding,
  isBrandFooter,
  normalizeFooter,
  applyBrand,
  MSG_DEFAULTS,
  botMsg
};
