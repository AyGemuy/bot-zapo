// Template paket penuh: SATU pilihan mengatur semuanya sekaligus — tema, bingkai balasan, gaya menu, font,
// header, media, mode & susunan tombol, offer, posisi teks. Dipakai `.setmenu paket` dan dashboard web.
import * as custom from "@/core/custom.js";
import { applyCombo, PARTS } from "@/ui/compose.js";
import { setTemplate } from "@/ui/template.js";
import { setLook } from "@/ui/button-look.js";

// [nama, tema, bingkai, gaya, header, mode, offer, posisi teks, susunan tombol, keterangan]
const RAW = {
  rapi: ["Rapi", "classic", "pong", "rapi", "image", "list", "off", "body", "horizontal", "Bersih, gambar + daftar"],
  ringkas: ["Ringkas", "minimal", "plain", "ringkas", "none", "list", "off", "body", "horizontal", "Tanpa header, paling ringan"],
  lokasi: ["Lokasi", "neoxr", "pong", "rapi", "location", "list", "off", "body", "horizontal", "Kartu lokasi + daftar"],
  "lokasi-offer": ["Lokasi + Offer", "royal", "elegan", "elegan", "location", "list", "on", "body", "horizontal", "Lokasi dengan label offer"],
  dokumen: ["Dokumen", "modern", "modern", "kotak", "document", "list", "off", "body", "horizontal", "Header file dokumen"],
  "dokumen-offer": ["Dokumen + Offer", "paper", "modern", "bulat", "document", "list", "on", "footer", "horizontal", "Dokumen, offer, isi di footer"],
  "dokumen-lembut": ["Dokumen Lembut", "soft", "bulat", "daftar", "document", "list", "on", "body", "horizontal", "Header dokumen dengan offer"],
  video: ["Video", "trending", "kotak", "welcome", "video", "list", "off", "body", "horizontal", "Header video / GIF"],
  sirkuit: ["Sirkuit", "sirkuit", "yz", "sirkuit", "image", "list", "off", "body", "horizontal", "乂 judul dengan ╭┈ ›"],
  pohon: ["Pohon", "tech", "tree", "cabang", "image", "list", "off", "body", "horizontal", "Garis bercabang ├─"],
  neon: ["Neon", "neon", "neon", "neon", "image", "list", "on", "body", "horizontal", "Blok tebal mencolok"],
  cyber: ["Cyber", "cyber", "terminal", "terminal", "location", "list", "off", "footer", "horizontal", "Monospace terminal"],
  sakura: ["Sakura", "sakura", "sakura", "sakura", "image", "list", "off", "body", "horizontal", "Hiasan bunga"],
  bintang: ["Bintang", "stellar", "bintang", "bintang", "image", "list", "off", "body", "horizontal", "Bingkai bintang"],
  nexray: ["Nexray", "zen", "nexray", "nexray", "location", "list", "off", "body", "horizontal", "Huruf kecil-kapital"],
  kutip: ["Kutip", "glass", "kutip", "kutip", "image", "list", "off", "body", "horizontal", "Gambar + teks berkutip"],
  welcome: ["Welcome", "aurora", "welcome", "welcome", "document", "list", "off", "body", "horizontal", "〔 bagian 〕 bergaris samping"],
  vertikal: ["Vertikal", "ocean", "card", "pohon", "image", "button", "off", "body", "vertical", "Tombol cepat tersusun ke bawah"],
  poll: ["Poll", "retro", "daftar", "daftar", "image", "poll", "off", "body", "horizontal", "Kategori dipilih lewat poll"],
  kapsul: ["Kapsul", "arrow", "kapsul", "kapsul", "image", "list", "off", "body", "horizontal", "◖ judul ◗ berbutir bulat"],
  istana: ["Istana", "royal", "istana", "istana", "location", "list", "on", "body", "horizontal", "Bingkai mahkota + offer"],
  gelombang: ["Gelombang", "ocean", "gelombang", "gelombang", "video", "list", "off", "body", "horizontal", "Garis bergelombang"],
  panah: ["Panah", "arrow", "panah", "panah", "document", "list", "off", "body", "horizontal", "➠ judul, ↳ butir"],
  monokrom: ["Monokrom", "pixel", "monokrom", "monokrom", "image", "list", "off", "footer", "horizontal", "Hitam putih, huruf mono"],
  klasik: ["Klasik", "classic", "klasik", "klasik", "legacy", "list", "off", "body", "horizontal", "Menu legacy ┌─「 」"],
  ninja: ["Ninja", "cyberblok", "ninja", "ninja", "location", "list", "off", "body", "horizontal", "⫷ judul ⫸ ringkas"],
  awan: ["Awan", "soft", "awan", "awan", "image", "button", "off", "body", "vertical", "Lembut, tombol cepat menurun"],
  petir: ["Petir", "flame", "petir", "petir", "video", "list", "on", "body", "horizontal", "Tegas, offer aktif"],
  permata: ["Permata", "stellar", "permata", "permata", "document", "list", "on", "footer", "horizontal", "Bingkai ◆◇, dokumen"],
  teks: ["Teks saja", "minimal", "plain", "minimal", "none", "text", "off", "body", "horizontal", "Tanpa tombol, aman di semua perangkat"]
};

const PACKS = Object.fromEntries(
  Object.entries(RAW).map(([id, [label, theme, frame, gaya, header, mode, offer, textIn, layout, desc]]) => [
    id,
    { label, desc, theme, frame, gaya, header, mode, offer, textIn, layout }
  ])
);

// gaya ala bot nexray / neoxr: header + offer + panel Menu dalam satu pesan
Object.assign(PACKS.nexray, { header: "document", offer: "on", sheet: "on", desc: "Dokumen + offer + panel Menu" });
PACKS.neoxr = { label: "Neoxr", desc: "Lokasi + offer + panel Menu", theme: "neoxr", frame: "card", gaya: "ringkas", header: "location", mode: "list", offer: "on", textIn: "body", layout: "horizontal", set: "cepat", sheet: "on" };

const extra = (label, theme, frame, gaya, mode, desc) => ({ label, desc, theme, frame, gaya, header: "image", mode, offer: "off", textIn: "body", layout: "horizontal" });
Object.assign(PACKS, {
  katalog: extra("Katalog", "modern", "card", "card", "carousel", "Carousel: kartu geser per kategori"),
  galeri: extra("Galeri", "aurora", "permata", "permata", "carousel", "Carousel bingkai permata"),
  airich: extra("AI Rich", "tech", "klasik", "klasik", "rich", "Rich: tabel kategori + saran"),
  konsol: extra("Konsol", "terminal", "terminal", "terminal", "rich", "Rich bergaya terminal")
});

/** Bentuk kiriman menu; bisa dipasangkan dengan SEMUA tampilan di atas: "neon.lokasi-offer". */
const SHAPE_HEADERS = { gambar: ["image", "Gambar"], lokasi: ["location", "Lokasi"], legacy: ["legacy", "Legacy"], dokumen: ["document", "Dokumen"], video: ["video", "Video"], polos: ["none", "Tanpa header"] };
const SHAPE_EXTRAS = {
  "": ["", {}],
  offer: ["Offer", { offer: "on" }],
  footer: ["isi di footer", { textIn: "footer" }],
  "offer-footer": ["Offer, isi di footer", { offer: "on", textIn: "footer" }],
  tombol: ["tombol cepat", { mode: "button" }],
  "tombol-offer": ["tombol cepat, Offer", { mode: "button", offer: "on" }],
  panel: ["panel Menu", { sheet: "on" }],
  "offer-panel": ["Offer, panel Menu", { offer: "on", sheet: "on" }]
};
const SHAPES_BUILDER = {
  carousel: { label: "Carousel kartu geser", group: "Builder lain", patch: { header: "image", mode: "carousel", offer: "off", textIn: "body", sheet: "off" } },
  rich: { label: "Rich tabel + saran", group: "Builder lain", patch: { header: "none", mode: "rich", offer: "off", textIn: "body", sheet: "off" } }
};
const SHAPES = Object.fromEntries(
  Object.entries(SHAPE_HEADERS).flatMap(([hk, [header, hl]]) =>
    Object.entries(SHAPE_EXTRAS).map(([ek, [el, extra]]) => [
      ek ? `${hk}-${ek}` : hk,
      { label: el ? `${hl} + ${el}` : hl, group: hl, patch: { header, mode: "list", offer: "off", textIn: "body", sheet: "off", ...extra } }
    ])
  )
);
Object.assign(SHAPES, SHAPES_BUILDER);

/** "look" atau "look.bentuk" → setelan lengkap; null bila tidak ada */
function resolvePack(id) {
  const [look, shape, more] = String(id ?? "").split(".");
  if (more !== undefined || !Object.hasOwn(PACKS, look)) return null;
  if (shape === undefined) return { id: look, ...PACKS[look] };
  if (!Object.hasOwn(SHAPES, shape)) return null;
  return { ...PACKS[look], ...SHAPES[shape].patch, id: `${look}.${shape}`, label: `${PACKS[look].label} · ${SHAPES[shape].label}` };
}

/** satu tampilan + satu bentuk secara acak */
function randomPack() {
  const pick = o => Object.keys(o)[Math.floor(Math.random() * Object.keys(o).length)];
  return `${pick(PACKS)}.${pick(SHAPES)}`;
}

const activePack = () => (resolvePack(custom.store().pack) ? custom.store().pack : "");

/** Terapkan satu paket. Pengaturan lama yang bisa menimpa (tema khusus menu/kategori, font, tipe tombol per perintah) dibersihkan. */
function applyPack(id) {
  const p = resolvePack(id);
  if (!p) return null;
  const menu = custom.getMenu();
  if (menu.template) custom.store().templateBackup = menu.template; // teks menu buatan sendiri disimpan, tidak dibuang
  custom.setMenu({ ...menu, theme: "", font: "", template: "", style: "" });
  applyCombo({ header: p.header, mode: p.mode, offer: p.offer, textIn: p.textIn, set: p.set || "lengkap", sheet: p.sheet || "off", format: p.mode === "text" ? "auto" : "cta", scope: custom.store().offer?.scope || "menu", gaya: p.gaya }, { full: true });
  custom.setStyle({ ...custom.getStyle(), font: "normal", themeOnPlugins: true, categoryThemes: {}, categoryFonts: {}, syncConsole: true });
  custom.setActiveTheme(p.theme);
  setTemplate({ style: p.frame });
  setLook({ layout: p.layout, labels: "bersih" });
  custom.setButtons({ mode: "type", horizontal: p.layout === "horizontal", categories: {}, plugins: {} });
  custom.store().pack = p.id;
  custom.save();
  return p;
}

/** keterangan isi paket (untuk bot & web) */
const packSummary = p => `${PARTS.header.options[p.header]} · ${PARTS.mode.options[p.mode]}${p.offer === "on" ? " · Offer" : ""}`;

export { PACKS, SHAPES, resolvePack, randomPack, activePack, applyPack, packSummary };
