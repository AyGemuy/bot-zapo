import * as custom from "@/core/custom.js";
import { PACKS, QUICK } from "@/ui/gaya.js";
import { BORDERS, BULLETS, TITLES, getUnicode, parseUnicode, box } from "@/ui/unicode.js";
import { applyPack, resolvePack, resetLook, allPacks, packSummary } from "@/ui/template-pack.js";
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
    let [rawKey, value] = [0, 1].map(i => String(ctx.args?.[i] || "").toLowerCase());
    // ".gaya neoxr" = ".tema paket neoxr"
    const short = String(ctx.command || ctx.cmd || "").toLowerCase() === "gaya" && resolvePack(rawKey) && !value;
    const key = short ? "paket" : ALIAS[rawKey] || rawKey;
    if (short) value = rawKey;
    try {
      if (["reset", "default", "bawaan"].includes(rawKey) || (key === "paket" && ["reset", "default", "bawaan"].includes(value))) {
        resetLook();
        setRich(false);
        return ctx.ok(`Tampilan kembali ke bawaan (*Kartu Unicode*).\nCek: ${P}menu`);
      }
      // .gaya uni [bingkai butir judul | acak]  ·  .gaya uni bingkai=tebal
      if (rawKey === "uni" || rawKey === "unicode") {
        const words = (ctx.args || []).slice(1).map(a => String(a).toLowerCase());
        const menuList = (title, table, slot, sample) => ({ title, rows: Object.keys(table).map(id => ({ title: id, description: sample(id), id: `${P}gaya uni ${slot}=${id}` })) });
        if (words[0] === "pilih" || (!words.length && rawKey === "uni")) {
          const now = getUnicode();
          return ctx.reply(`*Kombinasi Unicode*\n\nBingkai : ${now.border}\nButir : ${now.bullet}\nJudul : ${now.title}\n\nKetik: ${P}gaya uni tebal bintang ganda\nAcak: ${P}gaya uni acak`, {
            interactiveButtons: [{ list: { title: "Pilih Unicode", sections: [
              { title: "Cepat", rows: [{ title: "Acak", description: "kombinasi acak", id: `${P}gaya uni acak` }] },
              menuList("Bingkai", BORDERS, "bingkai", id => `${BORDERS[id][0]} … ${BORDERS[id][2]}`),
              menuList("Butir", BULLETS, "butir", id => `${BULLETS[id]} contoh`),
              menuList("Judul", TITLES, "judul", id => TITLES[id]("Menu").replace(/\*/g, ""))
            ] } }]
          });
        }
        const combo = parseUnicode(words);
        if (!combo) return ctx.fail(`Pilihan tidak dikenal. Ketik ${P}gaya uni untuk melihat daftar.`);
        custom.store().unicode = combo;
        applyPack("unicode");
        setRich(false);
        return ctx.reply(`*Unicode aktif*\n\n${box("CONTOH", [`${BULLETS[combo.bullet]} bingkai : ${combo.border}`, `${BULLETS[combo.bullet]} butir : ${combo.bullet}`, `${BULLETS[combo.bullet]} judul : ${combo.title}`], combo)}\n\nCek menu: ${P}menu`, { noStyle: true });
      }
      if (key === "paket" && value) {
        // satu paket mengganti header, isi, footer, dan tombol sekaligus
        const pack = applyPack(value);
        if (!pack) return ctx.fail(`Paket tidak dikenal. Ketik ${P}tema untuk melihat daftar.`);
        const [, , , , font, rich = false] = PACKS[value] ?? [];
        if (font && SET.font.ok(font)) SET.font.apply(font);
        setRich(rich);
        return ctx.ok(`Paket *${pack.label}* aktif.\n${packSummary(pack)}\n\nCek menu: ${P}menu\nKembali ke bawaan: ${P}gaya reset`);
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
        title: "Gaya cepat",
        highlight_label: "Pilih di sini",
        rows: QUICK.map(id => row(PACKS[id][0], `paket ${id}`, allPacks()[id].desc))
      },
      {
        title: "Reset",
        rows: [
          row("Kembalikan ke bawaan", "reset", "hapus semua pilihan tampilan"),
          row("Kombinasi Unicode", "uni", "bingkai × butir × judul")
        ]
      },
      {
        title: "Paket siap pakai",
        rows: Object.entries(allPacks())
          .filter(([id]) => !QUICK.includes(id))
          .map(([id, p]) => row(p.label, `paket ${id}`, p.desc))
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
    // daftar WhatsApp tidak tampil bila terlalu panjang: halaman utama berisi paket, setelan lain dibuka per bagian
    const PER_PAGE = 40;
    const parts = sections.slice(3); // sesudah Gaya cepat, Reset, Paket
    const [word, num] = (ctx.args || []).map(a => String(a).toLowerCase());
    const picked = word === "bagian" ? parts[Number(num) - 1] : null;
    const packs = sections[2].rows;
    const pages = Math.max(1, Math.ceil(packs.length / PER_PAGE));
    const page = Math.min(Math.max(Number(word === "hal" ? num : 1) || 1, 1), pages);
    const view = picked
      ? [{ ...picked, rows: picked.rows.slice(0, 99) }, { title: "Kembali", rows: [row("Daftar utama", "hal 1", "paket & reset")] }]
      : [
          sections[0],
          sections[1],
          { title: `Paket siap pakai ${page}/${pages}`, rows: packs.slice((page - 1) * PER_PAGE, page * PER_PAGE) },
          ...(pages > 1 ? [{ title: "Halaman", rows: [row(`Halaman ${(page % pages) + 1}`, `hal ${(page % pages) + 1}`, "paket lainnya")] }] : []),
          { title: "Atur per bagian", rows: parts.map((x, n) => row(x.title, `bagian ${n + 1}`, `${x.rows.length} pilihan`)) }
        ];
    return ctx.reply(
      `–  *T E M A  B O T*\n\n┌ ◦ *Garis* : ${custom.activeThemeId()}\n│ ◦ *Pesan* : ${template.getTemplate().style}\n│ ◦ *Menu* : ${custom.getMenu().variant || "kustom"}\n│ ◦ *Huruf* : ${custom.getStyle().font}\n│ ◦ *AIRich* : ${isRich() ? "on" : "off"}\n│ ◦ *Offer* : ${getOffer().on ? getOffer().scope : "off"}\n└ ◦ *Tombol* : ${getFormat()}\n\nPilih lewat daftar di bawah.`,
      { interactiveButtons: [{ list: { title: "Pilih Tema", sections: view } }] }
    );
  }
};
