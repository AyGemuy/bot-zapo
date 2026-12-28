// Template paket penuh: SATU pilihan mengatur semuanya sekaligus — tema, bingkai balasan, gaya menu, font,
// header, media, mode & susunan tombol, offer, posisi teks. Dipakai `.setmenu paket` dan dashboard web.
import * as custom from "@/core/custom.js";
import { applyCombo, PARTS } from "@/ui/compose.js";
import { setTemplate } from "@/ui/template.js";
import { setLook } from "@/ui/button-look.js";

// [nama, tema, bingkai, gaya, header, media, mode, offer, posisi teks, susunan tombol, keterangan]
const RAW = {
  rapi: ["Rapi", "classic", "pong", "rapi", "image", "none", "list", "off", "body", "horizontal", "Bersih, gambar + daftar"],
  ringkas: ["Ringkas", "minimal", "plain", "ringkas", "none", "none", "list", "off", "body", "horizontal", "Tanpa header, paling ringan"],
  lokasi: ["Lokasi", "neoxr", "pong", "rapi", "location", "none", "list", "off", "body", "horizontal", "Kartu lokasi + daftar"],
  "lokasi-offer": ["Lokasi + Offer", "royal", "elegan", "elegan", "location", "none", "list", "on", "body", "horizontal", "Lokasi dengan label offer"],
  dokumen: ["Dokumen", "modern", "modern", "kotak", "document", "none", "list", "off", "body", "horizontal", "Header file dokumen"],
  "dokumen-offer": ["Dokumen + Offer", "paper", "modern", "bulat", "document", "none", "list", "on", "footer", "horizontal", "Dokumen, offer, isi di footer"],
  "lokasi-dokumen": ["Lokasi + Dokumen", "soft", "bulat", "daftar", "location", "document", "list", "on", "body", "horizontal", "Dokumen dulu, lalu menu lokasi"],
  video: ["Video", "trending", "kotak", "welcome", "video", "none", "list", "off", "body", "horizontal", "Header video / GIF"],
  sirkuit: ["Sirkuit", "sirkuit", "yz", "sirkuit", "image", "none", "list", "off", "body", "horizontal", "乂 judul dengan ╭┈ ›"],
  pohon: ["Pohon", "tech", "tree", "cabang", "image", "none", "list", "off", "body", "horizontal", "Garis bercabang ├─"],
  neon: ["Neon", "neon", "neon", "neon", "image", "none", "list", "on", "body", "horizontal", "Blok tebal mencolok"],
  cyber: ["Cyber", "cyber", "terminal", "terminal", "location", "none", "list", "off", "footer", "horizontal", "Monospace terminal"],
  sakura: ["Sakura", "sakura", "sakura", "sakura", "image", "none", "list", "off", "body", "horizontal", "Hiasan bunga"],
  bintang: ["Bintang", "stellar", "bintang", "bintang", "image", "none", "list", "off", "body", "horizontal", "Bingkai bintang"],
  nexray: ["Nexray", "zen", "nexray", "nexray", "location", "none", "list", "off", "body", "horizontal", "Huruf kecil-kapital"],
  kutip: ["Kutip", "glass", "kutip", "kutip", "none", "image", "list", "off", "body", "horizontal", "Gambar terpisah + teks berkutip"],
  welcome: ["Welcome", "aurora", "welcome", "welcome", "document", "image", "list", "off", "body", "horizontal", "〔 bagian 〕 bergaris samping"],
  vertikal: ["Vertikal", "ocean", "card", "pohon", "image", "none", "button", "off", "body", "vertical", "Tombol cepat tersusun ke bawah"],
  poll: ["Poll", "retro", "daftar", "daftar", "image", "none", "poll", "off", "body", "horizontal", "Kategori dipilih lewat poll"],
  teks: ["Teks saja", "minimal", "plain", "minimal", "none", "none", "text", "off", "body", "horizontal", "Tanpa tombol, aman di semua perangkat"]
};

const PACKS = Object.fromEntries(
  Object.entries(RAW).map(([id, [label, theme, frame, gaya, header, media, mode, offer, textIn, layout, desc]]) => [
    id,
    { label, desc, theme, frame, gaya, header, media, mode, offer, textIn, layout }
  ])
);

const activePack = () => (Object.hasOwn(PACKS, custom.store().pack) ? custom.store().pack : "");

/** Terapkan satu paket. Pengaturan lama yang bisa menimpa (tema khusus menu/kategori, font, tipe tombol per perintah) dibersihkan. */
function applyPack(id) {
  if (!Object.hasOwn(PACKS, id)) return null;
  const p = PACKS[id];
  const menu = custom.getMenu();
  if (menu.template) custom.store().templateBackup = menu.template; // teks menu buatan sendiri disimpan, tidak dibuang
  custom.setMenu({ ...menu, theme: "", font: "", template: "", style: "" });
  applyCombo({ header: p.header, media: p.media, mode: p.mode, offer: p.offer, textIn: p.textIn, format: p.mode === "text" ? "auto" : "cta", gaya: p.gaya }, { full: true });
  custom.setStyle({ ...custom.getStyle(), font: "normal", themeOnPlugins: true, categoryThemes: {}, categoryFonts: {}, syncConsole: true });
  custom.setActiveTheme(p.theme);
  setTemplate({ style: p.frame });
  setLook({ layout: p.layout, labels: "bersih" });
  custom.setButtons({ mode: "type", horizontal: p.layout === "horizontal", categories: {}, plugins: {} });
  custom.store().pack = id;
  custom.save();
  return { id, ...p };
}

/** keterangan isi paket (untuk bot & web) */
const packSummary = p => `${PARTS.header.options[p.header]} · ${PARTS.mode.options[p.mode]}${p.offer === "on" ? " · Offer" : ""}`;

export { PACKS, activePack, applyPack, packSummary };
