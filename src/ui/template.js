// Template balasan standar bot: satu tempat untuk bentuk pesan sukses / gagal / peringatan / info / cara pakai / proses.
// Semua plugin memakai ctx.ok / ctx.fail / ctx.warn / ctx.info / ctx.usage / ctx.wait (juga ctx.send.ok, dst.),
// jadi gaya bisa diganti sekali lewat `.settemplate` dan ikut tema teks aktif (garis, bullet, huruf).
import * as custom from "@/core/custom.js";

const KINDS = {
  ok: { icon: "✅", title: "Berhasil" },
  fail: { icon: "❌", title: "Terjadi kendala" },
  warn: { icon: "⚠️", title: "Perhatian" },
  info: { icon: "ℹ️", title: "Info" },
  usage: { icon: "💡", title: "Cara pakai" },
  wait: { icon: "⏳", title: "Memproses" }
};

const STYLES = {
  plain: "Polos — ikon + teks",
  modern: "Modern — ikon + judul tebal, isi di baris bawah",
  card: "Kartu — judul & isi mengikuti tema (garis / bullet)"
};

function getTemplate() {
  const t = custom.store().tpl || {};
  return { style: t.style in STYLES ? t.style : "modern", styles: STYLES, kinds: KINDS };
}

function setTemplate(input = {}) {
  const style = input.style in STYLES ? input.style : getTemplate().style;
  custom.store().tpl = { style };
  custom.save();
  return getTemplate();
}

/** Bentuk teks balasan sesuai gaya aktif. kind ∈ KINDS; text boleh multi-baris. */
function render(kind, text, { style = getTemplate().style, title } = {}) {
  const k = KINDS[kind] || KINDS.info;
  const body = String(text ?? "").trim();
  const head = title || k.title;
  if (style === "plain") return `${k.icon} ${body}`;
  if (style === "card") {
    const th = custom.activeTheme();
    const rows = body.split("\n").filter(Boolean);
    return `${k.icon} ${custom.heading(head, th)}\n\n${custom.lines(rows, th)}`;
  }
  return `${k.icon} *${head}*\n${body}`;
}

export { KINDS, STYLES, getTemplate, setTemplate, render };
