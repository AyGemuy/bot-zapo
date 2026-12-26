// Template balasan standar bot: satu tempat untuk bentuk pesan sukses / gagal / peringatan / info / cara pakai / proses.
// Semua plugin memakai ctx.ok / ctx.fail / ctx.warn / ctx.info / ctx.usage / ctx.wait (juga ctx.send.ok, dst.),
// jadi gaya bisa diganti sekali lewat `.settemplate` dan ikut tema teks aktif (garis, bullet, huruf).
import * as custom from "@/core/custom.js";

import { app } from "@/core/state.js";
import { autobind } from "@/helper/autobind.js";
const SMALL = "ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ";
const smallCaps = t => String(t).toLowerCase().replaceAll(/[a-z]/g, c => SMALL[c.charCodeAt(0) - 97]);

const KINDS = {
  ok: { icon: "✅", title: "Berhasil" },
  fail: { icon: "❌", title: "Terjadi kendala" },
  warn: { icon: "⚠️", title: "Perhatian" },
  info: { icon: "ℹ️", title: "Info" },
  usage: { icon: "💡", title: "Cara pakai" },
  wait: { icon: "⏳", title: "Memproses" }
};

const STYLES = {
  pong: "Pong — judul huruf kecil-kapital, spasi lega, footer © nama bot",
  plain: "Polos — ikon + teks",
  modern: "Modern — ikon + judul tebal, isi di baris bawah",
  card: "Kartu — judul & isi mengikuti tema (garis / bullet)"
};

/** template: kumpulan fungsi modul ini dibungkus kelas (instance tunggal; fungsi bernama diekspor sebagai alias). */
class TemplateService {
  constructor() {
    autobind(this, ["getTemplate", "setTemplate", "render"]);
  }

  getTemplate() {
    const t = custom.store().tpl || {};
    return { style: t.style in STYLES ? t.style : "pong", styles: STYLES, kinds: KINDS };
  }

  setTemplate(input = {}) {
    const style = input.style in STYLES ? input.style : this.getTemplate().style;
    custom.store().tpl = { style };
    custom.save();
    return this.getTemplate();
  }

  /** Bentuk teks balasan sesuai gaya aktif. kind ∈ KINDS; text boleh multi-baris. */
  render(kind, text, { style = this.getTemplate().style, title } = {}) {
    const k = KINDS[kind] || KINDS.info;
    const body = String(text ?? "").trim();
    const head = title || k.title;
    if (style === "pong") {
      const name = app.config?.name || "Bot";
      return `${k.icon} ${smallCaps(head)}\n\n${body}\n\n© ${smallCaps(name)}`;
    }
    if (style === "plain") return `${k.icon} ${body}`;
    if (style === "card") {
      const th = custom.activeTheme();
      const rows = body.split("\n").filter(Boolean);
      return `${k.icon} ${custom.heading(head, th)}\n\n${custom.lines(rows, th)}`;
    }
    return `${k.icon} *${head}*\n${body}`;
  }
}
const templateService = new TemplateService();
const getTemplate = templateService.getTemplate;
const setTemplate = templateService.setTemplate;
const render = templateService.render;



export { KINDS, STYLES, getTemplate, setTemplate, render };

export { templateService };
