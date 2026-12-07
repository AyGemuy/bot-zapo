// Mode "edit": indikator proses berupa SATU pesan yang di-edit (bukan reaksi emoji).
//   ⏳ *Sedang memproses*…        ← tulisan, titik animasi
//   ▰▰▰▰▱▱▱▱▱▱ 40%              ← bar bergaya pilihan, persen perkiraan
// Dikirim & di-edit lewat sock.sendMessage → client.message.send zapo-js (editKey / revoke native), jadi tema + font
// dashboard (core/wa/send.js → textStyler) ikut berlaku. Semua pengaturan: app.config.react.loading / dashboard › Reaksi.
import * as reactions from "./reactions.js";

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
function clamp(n, a, b) {
  return Math.max(a, Math.min(b, Number.isFinite(+n) ? +n : a));
}
function glyphs(L) {
  const f = [...String(L.fill || "")][0],
    e = [...String(L.empty || "")][0];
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
const DOTS = ["", ".", "..", "..."];
/** Teks pesan loading dari konfigurasi `L` (getReactions().loading). */
function renderLoading(L, { key = "wait", sec = 0, pct, tick = 0, icon = "⏳" } = {}) {
  const p = pct ?? estimate(sec);
  const text = L.texts?.[key] || L.text;
  return String(L.template || "")
    .replace(/\{icon\}/g, icon)
    .replace(/\{text\}/g, text)
    .replace(/\{dots\}/g, DOTS[tick % 4])
    .replace(/\{bar\}/g, makeBar(p, L))
    .replace(/\{pct\}/g, String(p))
    .replace(/\{sec\}/g, String(Math.floor(sec)));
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
    const rx = reactions.getReactions();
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
    const label = L.done?.[kind] || "";
    try {
      if (mode === "edit") await this._edit(label || this._text(100));
      else if (mode === "keep")
        await this._edit(`${this._text(100)}${label ? "\n" + label : ""}`.replace(/\{dots\}/g, ""));
      else
        await this.ctx.sendMessage(k.remoteJid || this.ctx.chat, { delete: k }).catch(() => null);
    } catch {}
  }
}

/** Mulai loading untuk perintah ini (sekali; panggilan berikutnya diabaikan selama masih aktif). */
function startLoading(ctx, key = "wait") {
  if (ctx._loader && !ctx._loader.done) return ctx._loader;
  return (ctx._loader = new Loader(ctx, reactions.WAIT_KEYS.includes(key) ? key : "wait"));
}
/** Tutup loading (status: success | error | warn | info | deny). Aman dipanggil tanpa loading aktif. */
function finishLoading(ctx, kind = "success") {
  return ctx._loader && !ctx._loader.done ? ctx._loader.finish(kind) : Promise.resolve();
}
function loadingActive(ctx) {
  return Boolean(ctx._loader && !ctx._loader.done);
}

export {
  BAR_STYLES,
  BAR_STYLE_IDS,
  makeBar,
  renderLoading,
  startLoading,
  finishLoading,
  loadingActive
};
