// Indikator status perintah yang seragam di semua fitur. Tiga metode (config / dashboard):
//   mode "react" → reaksi emoji pada pesan perintah (⏳ → ✅ / ❌ …)
//   mode "edit"  → pesan loading yang di-EDIT (bar animasi + tulisan loading), selesai → dihapus / diubah (lihat core/loading.js)
//   mode "off"   → tanpa indikator sama sekali
// Plugin tetap menulis ctx.react("⏳" | "✅" | "❌" | "⚠️" | "ℹ️" | "🚫" | "🔍" | "💭" | "📥") — emoji kanonik itu dipetakan
// di lapisan kirim (core/wa/send.js) ke emoji pilihan owner, jadi 2.000+ pemanggilan tidak perlu diubah.
// Nama status ("wait"/"success"/"error"/"warn"/"info"/"deny"/"search"/"think"/"download") juga diterima.
// Prioritas pengaturan: bawaan di bawah  <  app.config.react (src/core/config.js)  <  dashboard (app.db.custom.reactions).
import { app } from "@/core/state.js";

const REACTION_MODES = ["react", "edit", "off"];
const LOADING_DEFAULTS = Object.freeze({
  // tulisan per status "menunggu"; {sec} = detik berjalan
  text: "Sedang memproses",
  texts: Object.freeze({
    search: "Sedang mencari",
    think: "Sedang berpikir",
    download: "Sedang mengunduh"
  }),
  // placeholder: {icon} emoji wait · {text} tulisan · {dots} titik animasi · {bar} bar · {pct} persen · {sec} detik
  template: "{icon} *{text}*{dots}\n{bar} {pct}%",
  style: "block", // block solid shade dot square diamond star line slim pill arrow green blue custom
  fill: "", // dipakai bila style = "custom" (atau menimpa style bila diisi)
  empty: "",
  width: 10, // panjang bar (4–30)
  interval: 1500, // ms antar edit (min 800 — jangan terlalu cepat agar akun aman)
  maxEdits: 40, // batas edit per pesan loading (setelahnya pesan dibiarkan statis)
  timeout: 120000, // ms; lewat ini pesan loading dibereskan otomatis
  // setelah selesai: "delete" (hapus) | "edit" (ubah jadi teks hasil di bawah) | "keep" (bar 100% + teks hasil)
  // boleh objek per status: { success: "delete", error: "edit" }
  finish: "delete",
  done: Object.freeze({
    success: "✅ *Selesai*",
    error: "❌ *Gagal*",
    warn: "⚠️ *Perhatian*",
    info: "ℹ️ *Info*",
    deny: "🚫 *Ditolak*"
  })
});
const REACTION_DEFAULTS = Object.freeze({
  enabled: true, // sinkron dengan mode (false = "off")
  mode: "react",
  auto: false, // true = bot sendiri memulai ⏳/loading saat perintah mulai & menutupnya saat selesai/gagal
  wait: "⏳",
  success: "✅",
  error: "❌",
  warn: "⚠️",
  info: "ℹ️",
  deny: "🚫",
  search: "🔍",
  think: "💭",
  download: "📥",
  loading: LOADING_DEFAULTS
});
const REACTION_KEYS = [
  "wait",
  "success",
  "error",
  "warn",
  "info",
  "deny",
  "search",
  "think",
  "download"
];
/** Status yang berarti "sedang bekerja" (memulai loading) vs "selesai" (menutup loading). */
const WAIT_KEYS = ["wait", "search", "think", "download"];
const DONE_KEYS = ["success", "error", "warn", "info", "deny"];
const CANON = {
  "⏳": "wait",
  "⌛": "wait",
  "✅": "success",
  "☑️": "success",
  "✔️": "success",
  "❌": "error",
  "⚠️": "warn",
  ℹ️: "info",
  "🚫": "deny",
  "🔍": "search",
  "🔎": "search",
  "💭": "think",
  "🤔": "think",
  "📥": "download"
};

function plain(v) {
  return v && typeof v === "object" && !Array.isArray(v);
}
function normalize(r) {
  const mode = r.enabled === false ? "off" : REACTION_MODES.includes(r.mode) ? r.mode : "react";
  const L = { ...LOADING_DEFAULTS, ...(plain(r.loading) ? r.loading : {}) };
  L.texts = { ...LOADING_DEFAULTS.texts, ...(plain(r.loading?.texts) ? r.loading.texts : {}) };
  L.done = { ...LOADING_DEFAULTS.done, ...(plain(r.loading?.done) ? r.loading.done : {}) };
  return { ...r, mode, enabled: mode !== "off", loading: L };
}
function layer(db = true) {
  const c = app.config?.react || {},
    d = (db && app.db?.custom?.reactions) || {};
  return normalize({
    ...REACTION_DEFAULTS,
    ...c,
    ...d,
    // loading digabung per tingkat: bawaan < config < dashboard
    loading: {
      ...(c.loading || {}),
      ...(d.loading || {}),
      texts: { ...(c.loading?.texts || {}), ...(d.loading?.texts || {}) },
      done: { ...(c.loading?.done || {}), ...(d.loading?.done || {}) }
    }
  });
}
function getReactions() {
  return layer(true);
}
/** Pengaturan tanpa tindihan dashboard (bawaan + app.config.react) — dasar untuk "kembalikan bawaan" & simpan selisih. */
function getReactionBase() {
  return layer(false);
}
// satu emoji (boleh urutan ZWJ / modifier / selektor variasi)
const ONE_EMOJI =
  /^(?:\p{Extended_Pictographic}|\p{Emoji_Presentation})(?:[\u{1F3FB}-\u{1F3FF}️]|‍(?:\p{Extended_Pictographic}|\p{Emoji_Presentation}))*$/u;
function isEmoji(s) {
  return typeof s === "string" && s.length <= 16 && ONE_EMOJI.test(s);
}
/** Kunci status untuk emoji kanonik atau nama; selain itu null. */
function reactionKey(e) {
  return REACTION_KEYS.includes(e) ? e : CANON[e] || null;
}
/**
 * Emoji yang benar-benar dikirim: dipetakan sesuai pengaturan; null = jangan kirim.
 * mode "off" membuang SEMUA reaksi bot (kecuali "" = hapus reaksi); mode "edit" tidak mengubah emoji
 * (penanganan loading ada di ctx.react → core/loading.js); emoji non-status lewat apa adanya.
 */
function mapReaction(e) {
  const r = getReactions();
  if (r.mode === "off") return e === "" ? e : null;
  const key = typeof e === "string" ? reactionKey(e) : null;
  if (!key) return e;
  return isEmoji(r[key]) ? r[key] : REACTION_DEFAULTS[key];
}

export {
  REACTION_MODES,
  LOADING_DEFAULTS,
  REACTION_DEFAULTS,
  REACTION_KEYS,
  WAIT_KEYS,
  DONE_KEYS,
  getReactions,
  getReactionBase,
  isEmoji,
  reactionKey,
  mapReaction
};
