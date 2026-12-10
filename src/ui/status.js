import { app } from "@/core/state.js";

// Mode "edit": indikator proses berupa SATU pesan yang di-edit (bukan reaksi emoji).
//   ⏳ *Sedang memproses*…        ← tulisan, titik animasi
//   ▰▰▰▰▱▱▱▱▱▱ 40%              ← bar bergaya pilihan, persen perkiraan
// Dikirim & di-edit lewat sock.sendMessage → client.message.send zapo-js (editKey / revoke native), jadi tema + font
// dashboard (core/wa/send.js → textStyler) ikut berlaku. Semua pengaturan: app.config.react.loading / dashboard › Reaksi.

const BAR_STYLES = {
  block: ["▰", "▱"],
  solid: ["█", "░"],
  shade: ["▓", "░"],
  dot: ["●", "○"],
  square: ["■", "□"],
  diamond: ["◆", "◇"],
  star: ["★", "☆"],
  line: ["━", "─"],
  slim: ["▮", "▯"],
  pill: ["▬", "▭"],
  arrow: ["▶", "▷"],
  green: ["🟩", "⬜"],
  blue: ["🟦", "⬜"],
  red: ["🟥", "⬜"]
};

const BAR_STYLE_IDS = [...Object.keys(BAR_STYLES), "custom"];

const DOTS = ["", ".", "..", "..."];

// Indikator status perintah yang seragam di semua fitur. Tiga metode (config / dashboard):
//   mode "react" → reaksi emoji pada pesan perintah (⏳ → ✅ / ❌ …)
//   mode "edit"  → pesan loading yang di-EDIT (bar animasi + tulisan loading), selesai → dihapus / diubah (lihat core/loading.js)
//   mode "off"   → tanpa indikator sama sekali
// Plugin tetap menulis ctx.react("⏳" | "✅" | "❌" | "⚠️" | "ℹ️" | "🚫" | "🔍" | "💭" | "📥") — emoji kanonik itu dipetakan
// di lapisan kirim (core/wa/send.js) ke emoji pilihan owner, jadi 2.000+ pemanggilan tidak perlu diubah.
// Nama status ("wait"/"success"/"error"/"warn"/"info"/"deny"/"search"/"think"/"download") juga diterima.
// Prioritas pengaturan: bawaan di bawah  <  app.config.react (src/core/config.js)  <  dashboard (app.db.custom.reactions).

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

// satu emoji (boleh urutan ZWJ / modifier / selektor variasi)
const ONE_EMOJI =
  /^(?:\p{Extended_Pictographic}|\p{Emoji_Presentation})(?:[\u{1F3FB}-\u{1F3FF}️]|‍(?:\p{Extended_Pictographic}|\p{Emoji_Presentation}))*$/u;

function clamp(n, a, b) {
  return Math.max(a, Math.min(b, Number.isFinite(+n) ? +n : a));
}

function glyphs(L) {
  const f = [...String(L.fill ?? "")][0],
    e = [...String(L.empty ?? "")][0];
  const base = BAR_STYLES[L.style] || BAR_STYLES.block;
  return [f || base[0], e || base[1]];
}

/** Bar teks: pct 0–100, lebar `width`. */
function makeBar(pct, L = {}) {
  const w = clamp(L.width ?? 10, 4, 30);
  const [f, e] = glyphs(L);
  const n = Math.round((w * clamp(pct, 0, 100)) / 100);
  return f.repeat(n) + e.repeat(w - n);
}

// persen perkiraan (tak ada progres nyata): naik cepat lalu melandai, tak pernah mencapai 100 sebelum selesai
function estimate(sec) {
  return Math.min(95, Math.round(95 * (1 - Math.exp(-sec / 6))));
}

/** Teks pesan loading dari konfigurasi `L` (getReactions().loading). */
function renderLoading(L, { key = "wait", sec = 0, pct, tick = 0, icon = "⏳" } = {}) {
  const p = pct ?? estimate(sec);
  const text = L.texts?.[key] || L.text;
  return String(L.template ?? "")
    .replaceAll("{icon}", icon)
    .replaceAll("{text}", text)
    .replaceAll("{dots}", DOTS[tick % 4])
    .replaceAll("{bar}", makeBar(p, L))
    .replaceAll("{pct}", String(p))
    .replaceAll("{sec}", String(Math.floor(sec)));
}

function finishMode(L, kind) {
  return (
    (typeof L.finish === "object" ? L.finish?.[kind] || L.finish?.default : L.finish) || "delete"
  );
}

class Loader {
  constructor(ctx, key) {
    this.ctx = ctx;
    this.key = key;
    this.t0 = Date.now();
    this.tick = 0;
    this.edits = 0;
    this.busy = Promise.resolve();
    this.done = false;
    const rx = getReactions();
    this.rx = rx;
    const L = rx.loading;
    this.sentKey = null;
    this.ready = Promise.resolve()
      .then(() => ctx.reply(this._text()))
      .then(m => {
        this.sentKey = m?.key?.id ? m.key : null;
      })
      .catch(() => {});
    const every = clamp(L.interval, 800, 10000);
    this.timer = setInterval(() => this._step(), every);
    this.timer.unref?.();
    this.killer = setTimeout(() => this.finish("warn", true), clamp(L.timeout, 5000, 6e5));
    this.killer.unref?.();
  }
  _text(pct) {
    return renderLoading(this.rx.loading, {
      key: this.key,
      sec: (Date.now() - this.t0) / 1000,
      pct,
      tick: this.tick,
      icon: this.rx.wait
    });
  }
  _edit(text) {
    const k = this.sentKey;
    if (!k) return Promise.resolve();
    return this.ctx.sendMessage(k.remoteJid || this.ctx.chat, { text, edit: k }).catch(() => null);
  }
  _step() {
    if (this.done || !this.sentKey) return;
    if (this.edits >= clamp(this.rx.loading.maxEdits, 1, 200)) return clearInterval(this.timer);
    this.tick++;
    this.edits++;
    this.busy = this.busy.then(() => this._edit(this._text()));
  }
  async finish(kind = "success", silent = false) {
    if (this.done) return;
    this.done = true;
    clearInterval(this.timer);
    clearTimeout(this.killer);
    await this.ready;
    await this.busy;
    const k = this.sentKey;
    if (!k) return;
    const L = this.rx.loading;
    const mode = silent ? "delete" : finishMode(L, kind);
    const label = L.done?.[kind] ?? "";
    try {
      if (mode === "edit") await this._edit(label || this._text(100));
      else if (mode === "keep")
        await this._edit(`${this._text(100)}${label ? "\n" + label : ""}`.replaceAll("{dots}", ""));
      else
        await this.ctx.sendMessage(k.remoteJid || this.ctx.chat, { delete: k }).catch(() => null);
    } catch {}
  }
}

/** Mulai loading untuk perintah ini (sekali; panggilan berikutnya diabaikan selama masih aktif). */
function startLoading(ctx, key = "wait") {
  if (ctx._loader && !ctx._loader.done) return ctx._loader;
  return (ctx._loader = new Loader(ctx, WAIT_KEYS.includes(key) ? key : "wait"));
}

/** Tutup loading (status: success | error | warn | info | deny). Aman dipanggil tanpa loading aktif. */
function finishLoading(ctx, kind = "success") {
  return ctx._loader && !ctx._loader.done ? ctx._loader.finish(kind) : Promise.resolve();
}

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
  const c = app.config?.react ?? {},
    d = (db && app.db?.custom?.reactions) || {};
  return normalize({
    ...REACTION_DEFAULTS,
    ...c,
    ...d,
    // loading digabung per tingkat: bawaan < config < dashboard
    loading: {
      ...(c.loading ?? {}),
      ...(d.loading ?? {}),
      texts: { ...(c.loading?.texts ?? {}), ...(d.loading?.texts ?? {}) },
      done: { ...(c.loading?.done ?? {}), ...(d.loading?.done ?? {}) }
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

function isEmoji(s) {
  return typeof s === "string" && s.length <= 16 && ONE_EMOJI.test(s);
}

/** Kunci status untuk emoji kanonik atau nama; selain itu null. */
function reactionKey(e) {
  return REACTION_KEYS.includes(e) ? e : (CANON[e] ?? null);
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
  BAR_STYLES,
  BAR_STYLE_IDS,
  makeBar,
  renderLoading,
  startLoading,
  finishLoading,
  REACTION_MODES,
  LOADING_DEFAULTS,
  REACTION_DEFAULTS,
  REACTION_KEYS,
  WAIT_KEYS,
  getReactions,
  getReactionBase,
  isEmoji,
  reactionKey,
  mapReaction
};
