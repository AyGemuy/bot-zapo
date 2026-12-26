import * as custom from "@/core/custom.js";
import * as template from "@/ui/template.js";

// .tema — SATU daftar pilihan untuk tampilan seluruh bot (juga bisa dari dashboard › Tampilan)
//   .tema                         → daftar pilihan
//   .tema paket <id>              → sekali pilih: garis + bentuk pesan + menu + huruf
//   .tema garis|pesan|menu|font <id>   → ubah satu bagian saja
const PACKS = {
  pong: ["Pong (bawaan)", "classic", "pong", "kotak", "normal"],
  minimal: ["Minimal", "minimal", "plain", "minimal", "normal"],
  neon: ["Neon", "neon", "modern", "neon", "normal"],
  neoxr: ["Neoxr", "neoxr", "card", "bintang", "normal"],
  modern: ["Modern", "modern", "modern", "elegan", "normal"],
  arrow: ["Arrow", "arrow", "card", "pohon", "normal"],
  royal: ["Royal", "royal", "pong", "elegan", "smallcaps"],
  tech: ["Tech", "tech", "card", "terminal", "normal"],
  sakura: ["Sakura", "sakura", "pong", "sakura", "normal"]
};

const themeIds = () => custom.listThemes().map(t => t.id);
const fontIds = () => custom.FONT_LIST().map(f => f.id);

const SET = {
  garis: {
    ok: v => themeIds().includes(v),
    apply: v => custom.setActiveTheme(v),
    label: "Garis & judul"
  },
  pesan: {
    ok: v => v in template.STYLES,
    apply: v => template.setTemplate({ style: v }),
    label: "Bentuk pesan"
  },
  menu: {
    ok: v => v in custom.MENU_VARIANTS,
    apply: v => custom.setMenu({ ...custom.getMenu(), variant: v }),
    label: "Gaya menu"
  },
  font: {
    ok: v => fontIds().includes(v),
    apply: v => custom.setStyle({ ...custom.getStyle(), font: v }),
    label: "Huruf"
  }
};
const ALIAS = { theme: "garis", tema: "garis", template: "pesan", gaya: "pesan" };

export default {
  name: "tema",
  aliases: ["setstyle", "settema", "setfont", "gayateks", "setgaya", "gaya"],
  description: "Pilih tema/gaya tampilan seluruh bot lewat satu daftar",
  category: "Owner",
  owner: true,
  example: ".tema | .tema paket neon | .tema pesan modern",
  async execute({ ctx }) {
    const P = ctx.prefix || ".";
    const [rawKey, value] = [0, 1].map(i => String(ctx.args?.[i] || "").toLowerCase());
    const key = ALIAS[rawKey] || rawKey;
    try {
      if (key === "paket" && value) {
        const pack = PACKS[value];
        if (!pack) return ctx.fail(`Paket tidak dikenal. Ketik ${P}tema untuk melihat daftar.`);
        const [label, garis, pesan, menu, font] = pack;
        for (const [k, v] of Object.entries({ garis, pesan, menu, font }))
          if (SET[k].ok(v)) SET[k].apply(v);
        return ctx.ok(`Paket *${label}* aktif.\nSemua pesan bot mengikuti gaya ini.\nCek menu: ${P}menu`);
      }
      if (key === "console" && value) {
        if (!custom.THEME_IDS().some(t => t.id === value)) return ctx.fail("Tema konsol tidak dikenal.");
        custom.setStyle({ ...custom.getStyle(), consoleTheme: value });
        return ctx.ok(`Tema konsol: *${value}*`);
      }
      if (SET[key] && value) {
        if (!SET[key].ok(value))
          return ctx.fail(`Pilihan tidak dikenal. Ketik ${P}tema untuk melihat daftar.`);
        SET[key].apply(value);
        return ctx.ok(`${SET[key].label}: *${value}*`);
      }
    } catch (e) {
      return ctx.fail(e.message);
    }

    const row = (title, id, description) => ({
      title: String(title).slice(0, 24),
      description,
      id: `${P}tema ${id}`
    });
    const sections = [
      {
        title: "Paket siap pakai",
        highlight_label: "Termudah",
        rows: Object.entries(PACKS).map(([id, [label, garis, pesan]]) =>
          row(label, `paket ${id}`, `garis ${garis} · pesan ${pesan}`)
        )
      },
      {
        title: "Bentuk pesan",
        rows: Object.entries(template.STYLES).map(([id, desc]) => row(id, `pesan ${id}`, desc))
      },
      {
        title: "Garis & judul",
        rows: custom.listThemes().map(t => row(t.name, `garis ${t.id}`, `${t.top} ${t.mid} ${t.end}`))
      },
      {
        title: "Gaya menu",
        rows: Object.entries(custom.MENU_VARIANTS).map(([id, label]) => row(label, `menu ${id}`))
      },
      {
        title: "Huruf",
        rows: custom.FONT_LIST().map(f => row(f.name, `font ${f.id}`, f.sample))
      }
    ];
    return ctx.reply(
      `–  *T E M A  B O T*\n\n┌ ◦ *Garis* : ${custom.activeThemeId()}\n│ ◦ *Pesan* : ${template.getTemplate().style}\n│ ◦ *Menu* : ${custom.getMenu().variant || "kustom"}\n└ ◦ *Huruf* : ${custom.getStyle().font}\n\nPilih lewat daftar di bawah.`,
      { interactiveButtons: [{ list: { title: "Pilih Tema", sections } }] }
    );
  }
};
