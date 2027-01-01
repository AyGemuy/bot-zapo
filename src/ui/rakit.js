// RAKIT MENU — satu tempat untuk mengatur SEMUA bagian tampilan bot sampai ke akarnya.
// Dipakai `.setmenu rakit` dan dashboard web (Tampilan › Rakit menu), jadi keduanya selalu sinkron.
//
//   Tampilan : tema (garis & judul), bingkai pesan, huruf, gaya teks
//   Pesan    : header, jenis tombol, isi tombol, panel Menu, berlaku untuk, posisi teks, susunan, ikon, format
//   Daftar   : gaya daftar, sub-daftar, nav sub, kategori per section, maks tombol, badge
//   Offer    : hidup/mati, gaya label, teks/kode sendiri
//   Kartu    : tema kartu game/RPG, bingkai, gaya huruf kartu, lingkup
//   Teks     : template menu (bisa ditulis sendiri), judul daftar, judul panel
import * as custom from "@/core/custom.js";
import { PARTS, applyCombo, getCombo } from "@/ui/compose.js";
import { getOffer, setOffer } from "@/ui/offer.js";
import { getFormat, setFormat } from "@/ui/button-format.js";
import { getLook, setLook, LAYOUTS, LABELS } from "@/ui/button-look.js";
import { FRAMES } from "@/ui/frame.js";
import { FONT_IDS, FONTS } from "@/ui/style.js";
import { getTemplate, setTemplate } from "@/ui/template.js";
import { CARD_THEMES, CARD_FRAMES, CARD_STYLES, getGameCard, setGameCard } from "@/ui/game-card.js";
import { SUB_STYLES as SUB_STYLE_OPTS } from "@/ui/menu-layout.js";

const LIST_STYLES = { tree: "Pohon bercabang", compact: "Rapat satu baris", bullets: "Butir •" };
const SUB_STYLES = { ...SUB_STYLE_OPTS };
const MENU_TEXT_LIMIT = 4000;

/** Bagian rakit: label + pilihan + cara baca/tulis nilai saat ini. */
function parts() {
  const themeOpts = Object.fromEntries(custom.listThemes().map(t => [t.id, t.name]));
  const frameOpts = Object.fromEntries(Object.entries(FRAMES).map(([k, v]) => [k, v]));
  const fontOpts = Object.fromEntries(FONT_IDS.map(id => [id, FONTS[id]?.name || id]));
  const variantOpts = Object.fromEntries(
    Object.entries(custom.MENU_VARIANTS).filter(([k]) => k !== "custom").map(([k, v]) => [k, v.split(" — ")[0]])
  );
  const offerPresets = Object.fromEntries(
    Object.entries(getOffer().presets).map(([k, v]) => [k, v.label || k])
  );
  return {
    tema: { group: "Tampilan", label: "Tema (garis & judul)", options: themeOpts },
    bingkai: { group: "Tampilan", label: "Bingkai pesan", options: frameOpts },
    huruf: { group: "Tampilan", label: "Huruf", options: fontOpts },
    gaya: { group: "Tampilan", label: "Gaya teks", options: variantOpts },
    header: { group: "Pesan", label: "Header", options: PARTS.header.options },
    mode: { group: "Pesan", label: "Jenis tombol", options: PARTS.mode.options },
    set: { group: "Pesan", label: "Isi tombol", options: PARTS.set.options },
    sheet: { group: "Pesan", label: "Panel Menu", options: PARTS.sheet.options },
    scope: { group: "Pesan", label: "Berlaku untuk", options: PARTS.scope.options },
    textIn: { group: "Pesan", label: "Isi menu di", options: PARTS.textIn.options },
    susunan: { group: "Pesan", label: "Susunan tombol", options: LAYOUTS },
    ikon: { group: "Pesan", label: "Teks tombol", options: LABELS },
    format: { group: "Pesan", label: "Jenis tombol WA", options: PARTS.format.options },
    listStyle: { group: "Daftar", label: "Gaya daftar", options: LIST_STYLES },
    sub: { group: "Daftar", label: "Sub-daftar", options: SUB_STYLES },
    subnav: { group: "Daftar", label: "Nav sub-daftar", options: { on: "Tampil", off: "Sembunyi" } },
    perSection: { group: "Daftar", label: "Kategori per bagian", options: Object.fromEntries([2, 3, 4, 5, 6, 8, 10].map(n => [String(n), `${n} kategori`])) },
    maxButtons: { group: "Daftar", label: "Maks tombol", options: Object.fromEntries([3, 4, 5, 6, 8, 10].map(n => [String(n), `${n} tombol`])) },
    // daftar bergaya ikon (mis. template "GIF Ikon"): ikon tombol daftar + font judul baris
    ikonDaftar: { group: "Daftar", label: "Ikon tombol daftar", options: { DEFAULT: "Bawaan (daftar)", REVIEW: "Ulasan (centang)", PROMOTION: "Promosi (tag)", DOCUMENT: "Dokumen", PRODUCT: "Produk", LIST: "Daftar garis" } },
    hurufBaris: { group: "Daftar", label: "Huruf judul baris", options: { "": "Ikut huruf menu", ...Object.fromEntries(Object.entries(FONTS).map(([k, v]) => [k, v.name])) } },
    badge: { group: "Daftar", label: "Tanda ⓁⓄⓅ", options: { on: "Tampil", off: "Sembunyi" } },
    offer: { group: "Offer", label: "Label offer", options: { off: "Mati", on: "Aktif" } },
    offerGaya: { group: "Offer", label: "Gaya label offer", options: offerPresets },
    kartuTema: { group: "Kartu Game/RPG", label: "Tema kartu", options: Object.fromEntries(Object.entries(CARD_THEMES).map(([k, v]) => [k, v.label])) },
    kartuBingkai: { group: "Kartu Game/RPG", label: "Bingkai kartu", options: { ...CARD_FRAMES } },
    kartuGaya: { group: "Kartu Game/RPG", label: "Gaya kartu", options: { ...CARD_STYLES } },
    kartuHuruf: { group: "Kartu Game/RPG", label: "Huruf kartu", options: { normal: "Normal", bold: "Tebal", mono: "Monospace", serif: "Serif", rounded: "Bulat" } },
    kartuLingkup: { group: "Kartu Game/RPG", label: "Berlaku untuk", options: { game: "Game & RPG saja", all: "Semua gambar HTML" } }
  };
}

/** Nilai rakit saat ini (semua bagian). */
function getRakit() {
  const m = custom.getMenu();
  const c = getCombo();
  const tpl = getTemplate();
  const look = getLook();
  const off = getOffer();
  const card = getGameCard();
  return {
    tema: c.tema,
    bingkai: tpl.style,
    huruf: custom.getStyle().font || "normal",
    gaya: m.variant in custom.MENU_VARIANTS && m.variant !== "custom" ? m.variant : "rapi",
    header: c.header,
    mode: c.mode,
    set: c.set,
    sheet: c.sheet,
    scope: c.scope,
    textIn: c.textIn,
    susunan: look.layout,
    ikon: look.labels,
    format: getFormat(),
    listStyle: m.listStyle,
    sub: m.sub?.style || "commands",
    subnav: m.sub?.nav === false ? "off" : "on",
    perSection: String(m.layout?.list?.perSection || 6),
    maxButtons: String(m.maxButtons || 6),
    ikonDaftar: m.layout?.list?.icon || "DEFAULT",
    hurufBaris: m.layout?.list?.font || "",
    badge: m.showBadges === false ? "off" : "on",
    offer: off.on ? "on" : "off",
    offerGaya: off.preset,
    kartuTema: card.theme,
    kartuBingkai: card.frame,
    kartuGaya: card.style,
    kartuHuruf: card.font,
    kartuLingkup: card.scope
  };
}

/** Terapkan satu/sebagian bagian rakit. Nilai tak dikenal diabaikan (aman dari dashboard). */
function setRakit(patch = {}) {
  const P = parts();
  const val = {};
  for (const [k, v] of Object.entries(patch)) if (P[k] && Object.hasOwn(P[k].options, String(v))) val[k] = String(v);

  // 1) bagian yang lewat mesin rakit (header, tombol, offer, teks, susunan, ikon, format, tema, gaya)
  const combo = {};
  for (const k of ["header", "mode", "set", "sheet", "scope", "textIn", "susunan", "ikon", "format", "tema", "gaya", "offer"])
    if (val[k] !== undefined) combo[k] = val[k];
  if (Object.keys(combo).length) applyCombo(combo, { full: false });

  // 2) tema & bingkai & huruf & gaya teks
  if (val.tema && val.tema !== custom.activeThemeId()) custom.setActiveTheme(val.tema);
  if (val.bingkai && val.bingkai !== getTemplate().style) setTemplate({ style: val.bingkai });
  if (val.huruf) custom.setStyle({ ...custom.getStyle(), font: val.huruf });

  // 3) daftar & offer
  const m = custom.getMenu();
  const nextMenu = { ...m };
  if (val.listStyle) nextMenu.listStyle = val.listStyle;
  if (val.maxButtons) nextMenu.maxButtons = Number(val.maxButtons);
  if (val.badge) nextMenu.showBadges = val.badge === "on";
  if (val.sub || val.subnav) nextMenu.sub = { ...m.sub, ...(val.sub ? { style: val.sub } : {}), ...(val.subnav ? { nav: val.subnav === "on" } : {}) };
  if (val.perSection) nextMenu.layout = { ...m.layout, enabled: true, list: { ...(m.layout?.list || {}), perSection: Number(val.perSection) } };
  if (val.ikonDaftar || val.hurufBaris !== undefined) {
    const base = nextMenu.layout ?? m.layout;
    nextMenu.layout = {
      ...base,
      enabled: true,
      list: { ...(base?.list || {}), ...(val.ikonDaftar ? { icon: val.ikonDaftar } : {}), ...(val.hurufBaris !== undefined ? { font: val.hurufBaris } : {}) }
    };
  }
  if (Object.keys(nextMenu).some(k => nextMenu[k] !== m[k])) custom.setMenu(nextMenu);
  if (val.offerGaya) setOffer({ preset: val.offerGaya });

  // 4) kartu game/RPG
  const card = {};
  for (const [k, ck] of [["kartuTema", "theme"], ["kartuBingkai", "frame"], ["kartuGaya", "style"], ["kartuHuruf", "font"], ["kartuLingkup", "scope"]])
    if (val[k] !== undefined) card[ck] = val[k];
  if (Object.keys(card).length) setGameCard(card);

  custom.store().pack = ""; // setelan manual = bukan paket lagi
  custom.save();
  return getRakit();
}

/** Ringkasan rakit (untuk bot & dashboard). */
function rakitText(value = getRakit()) {
  const P = parts();
  const groups = {};
  for (const [k, p] of Object.entries(P)) (groups[p.group] ??= []).push(`${p.label}: *${p.options[value[k]] ?? value[k]}*`);
  return Object.entries(groups).map(([g, rows]) => `*${g}*\n${rows.map(r => `  ${r}`).join("\n")}`).join("\n\n");
}

/** Bagian per grup untuk pemilih tombol (dashboard memakai ini juga). */
function rakitGroups() {
  const P = parts();
  const out = {};
  for (const [k, p] of Object.entries(P)) (out[p.group] ??= []).push({ key: k, label: p.label, options: p.options });
  return out;
}

/** Teks menu yang bisa diedit langsung. */
function getMenuText() {
  const m = custom.getMenu();
  return { template: m.template || "", defTpl: custom.menuTpl(), listTitle: m.listTitle, listHeading: m.listHeading };
}

function setMenuText({ template, listTitle, listHeading } = {}) {
  const m = custom.getMenu();
  const next = { ...m };
  if (template !== undefined) next.template = String(template || "").slice(0, MENU_TEXT_LIMIT);
  if (listTitle !== undefined) next.listTitle = String(listTitle || "").slice(0, 40) || m.listTitle;
  if (listHeading !== undefined) next.listHeading = String(listHeading || "").slice(0, 40) || m.listHeading;
  custom.setMenu(next);
  return getMenuText();
}

// RAKIT_PARTS dibaca seperti objek biasa, tetapi isinya selalu dihitung ulang
// (daftar tema & pilihan offer bisa berubah tanpa restart).
const RAKIT_PARTS = new Proxy(
  {},
  {
    get: (_, k) => parts()[k],
    has: (_, k) => k in parts(),
    ownKeys: () => Reflect.ownKeys(parts()),
    getOwnPropertyDescriptor: () => ({ enumerable: true, configurable: true })
  }
);

export { RAKIT_PARTS, parts as rakitParts, getRakit, setRakit, rakitText, rakitGroups, getMenuText, setMenuText, LIST_STYLES, SUB_STYLES };
