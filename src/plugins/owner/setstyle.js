import * as custom from "@/core/custom.js";
import * as template from "@/ui/template.js";
import { isRich, setRich } from "@/ui/rich-reply.js";
import { OFFER_PRESETS, getOffer, setOffer } from "@/ui/offer.js";
import { FORMATS, getFormat, setFormat } from "@/ui/button-format.js";

// .tema — SATU daftar pilihan untuk tampilan seluruh bot (juga bisa dari dashboard › Tampilan)
//   .tema                         → daftar pilihan
//   .tema paket <id>              → sekali pilih: garis + bentuk pesan + menu + huruf
//   .tema garis|pesan|menu|font <id>   → ubah satu bagian saja
//   .tema rich on|off
//   .tema offer on|off|menu|semua  ·  .tema offer teks|kode|url|hari <isi>
//   .tema offer gaya <kawai|cool|neon|minimal|custom>  → preset label penawaran
const PACKS = {
  pong: ["Pong (bawaan)", "classic", "pong", "kotak", "normal"],
  minimal: ["Minimal", "minimal", "plain", "minimal", "normal"],
  neon: ["Neon", "neon", "modern", "neon", "normal"],
  neoxr: ["Neoxr", "neoxr", "card", "bintang", "normal"],
  modern: ["Modern", "modern", "modern", "elegan", "normal"],
  arrow: ["Arrow", "arrow", "card", "pohon", "normal"],
  royal: ["Royal", "royal", "pong", "elegan", "smallcaps"],
  tech: ["Tech", "tech", "card", "terminal", "normal"],
  sakura: ["Sakura", "sakura", "sakura", "sakura", "normal"],
  welcome: ["Welcome", "modern", "welcome", "welcome", "normal"],
  sirkuit: ["Sirkuit (乂)", "sirkuit", "yz", "sirkuit", "normal"],
  daftar: ["Daftar ━━", "tech", "daftar", "daftar", "normal"],
  cabang: ["Cabang ◇", "modern", "tree", "cabang", "normal"],
  nexray: ["Nexray", "classic", "nexray", "nexray", "normal"],
  kotak: ["Kotak ⬡", "classic", "kotak", "kotak", "normal"],
  elegan: ["Elegan", "royal", "elegan", "elegan", "normal"],
  neonblok: ["Neon Blok", "neon", "neon", "neon", "normal"],
  bulat: ["Bulat", "modern", "bulat", "bulat", "normal"],
  bintang: ["Bintang", "stellar", "bintang", "bintang", "normal"],
  kutip: ["Kutip", "minimal", "kutip", "kutip", "normal"],
  terminal: ["Terminal", "terminal", "terminal", "terminal", "normal"],
  airich: ["AIRich penuh", "classic", "pong", "welcome", "normal", true]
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
  select: true,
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
        const [label, garis, pesan, menu, font, rich = false] = pack;
        setRich(rich);
        for (const [k, v] of Object.entries({ garis, pesan, menu, font }))
          if (SET[k].ok(v)) SET[k].apply(v);
        return ctx.ok(`Paket *${label}* aktif.\nSemua pesan bot mengikuti gaya ini.\nCek menu: ${P}menu`);
      }
      if (key === "console" && value) {
        if (!custom.THEME_IDS().some(t => t.id === value)) return ctx.fail("Tema konsol tidak dikenal.");
        custom.setStyle({ ...custom.getStyle(), consoleTheme: value });
        return ctx.ok(`Tema konsol: *${value}*`);
      }
      if (key === "rich" && ["on", "off"].includes(value)) {
        setRich(value === "on");
        return ctx.ok(`AIRich penuh: *${value}*`);
      }
      if (key === "tombol" && value) {
        if (!setFormat(value)) return ctx.fail(`Pilih: ${P}tema tombol auto · cta · legacy`);
        const note = {
          auto: "Mengikuti tulisan tiap plugin.",
          cta: "Semua tombol dikirim sebagai interactiveMessage.",
          legacy: "Tombol balasan (maks 3) dan daftar dikirim sebagai buttonsMessage.\nTombol URL/salin tetap CTA. Label offer tidak tampil di pesan legacy."
        }[value];
        return ctx.ok(`Tipe tombol: *${FORMATS[value]}*\n${note}`);
      }
      if (key === "offer" && value) {
        const rest = (ctx.args || []).slice(2).join(" ").trim();
        const field = { teks: "text", kode: "code", url: "url", hari: "days" }[value];
        // .tema offer gaya kawai  ·  .tema offer gaya custom
        if (value === "gaya") {
          const preset = String(rest || "").toLowerCase();
          if (!preset) {
            const o0 = getOffer();
            return ctx.pickList(
              "Gaya label offer",
              Object.entries(OFFER_PRESETS).map(([id, p]) => ({
                title: `${o0.preset === id ? "✓ " : ""}${p.label}`.slice(0, 24),
                description: `${p.text || "tulis sendiri"} · ${p.desc}`.slice(0, 72),
                id: `${ctx.prefix || "."}tema offer gaya ${id}`
              })),
              { body: "*Pilih gaya offer*\n\nTeks & kode ikut preset; pilih *Kustom* untuk menulis sendiri.", button: "Gaya offer" }
            );
          }
          if (!OFFER_PRESETS[preset]) return ctx.fail(`Gaya tidak ada. Pilih: ${Object.keys(OFFER_PRESETS).join(" · ")}`);
          const o1 = setOffer({ preset, on: true });
          return ctx.ok(
            `Gaya offer: *${OFFER_PRESETS[o1.preset].label}*\nTeks: ${o1.text}\nKode: ${o1.code}\n\nUbah manual: ${ctx.prefix || "."}tema offer teks <isi>`
          );
        }
        if (value === "on" || value === "off") setOffer({ on: value === "on" });
        else if (value === "menu" || value === "semua") setOffer({ on: true, scope: value });
        else if (field && rest) {
          if (field === "url" && !/^https?:\/\//i.test(rest)) return ctx.fail("URL harus diawali http:// atau https://");
          if (field === "days" && !/^\d+$/.test(rest)) return ctx.fail("Hari harus angka (0 = tanpa batas).");
          setOffer({ [field]: field === "days" ? Number(rest) : rest.slice(0, field === "url" ? 300 : 60) });
        } else return ctx.fail(`Contoh: ${P}tema offer on · ${P}tema offer teks Promo Akhir Tahun`);
        const o = getOffer();
        return ctx.ok(
          `Offer: *${o.on ? "on" : "off"}* (${o.scope})\nTeks: ${o.text}\nKode: ${o.code}\nBerakhir: ${o.days ? o.days + " hari" : "tanpa batas"}`
        );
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
        title: "Tipe tombol",
        rows: [
          row("Otomatis", "tombol auto", "sesuai tulisan plugin"),
          row("CTA", "tombol cta", "interactiveMessage: balasan, URL, salin, daftar"),
          row("Legacy", "tombol legacy", "buttonsMessage: balasan (maks 3) dan daftar")
        ]
      },
      {
        title: "Label Offer",
        highlight_label: "Kawai · Cool",
        rows: [
          row("Offer ON (menu)", "offer menu", "label penawaran di menu"),
          row("Offer ON (semua)", "offer semua", "di menu & semua pesan bertombol"),
          row("Offer OFF", "offer off", "tanpa label penawaran"),
          row("Gaya offer", "offer gaya", "kawai · cool · neon · minimal · kustom")
        ]
      },
      {
        title: "AIRich",
        rows: [
          row("AIRich penuh: ON", "rich on", "balasan teks jadi pesan AIRich"),
          row("AIRich penuh: OFF", "rich off", "balasan teks biasa")
        ]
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
      `–  *T E M A  B O T*\n\n┌ ◦ *Garis* : ${custom.activeThemeId()}\n│ ◦ *Pesan* : ${template.getTemplate().style}\n│ ◦ *Menu* : ${custom.getMenu().variant || "kustom"}\n│ ◦ *Huruf* : ${custom.getStyle().font}\n│ ◦ *AIRich* : ${isRich() ? "on" : "off"}\n│ ◦ *Offer* : ${getOffer().on ? getOffer().scope : "off"}\n└ ◦ *Tombol* : ${getFormat()}\n\nPilih lewat daftar di bawah.`,
      { interactiveButtons: [{ list: { title: "Pilih Tema", sections } }] }
    );
  }
};
