// Template paket penuh: SATU pilihan mengatur semuanya sekaligus — tema, bingkai balasan, gaya menu, font,
// header, media, mode & susunan tombol, offer, posisi teks. Dipakai `.setmenu paket` dan dashboard web.
import * as custom from "@/core/custom.js";
import { applyCombo, getCombo, PARTS } from "@/ui/compose.js";
import { STYLES, setTemplate } from "@/ui/template.js";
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
  nexray: ["Nexray", "zen", "nexray", "nexray", "location", "list", "off", "body", "horizontal", "Huruf kecil-kapital"],
  kutip: ["Kutip", "glass", "kutip", "kutip", "image", "list", "off", "body", "horizontal", "Gambar + teks berkutip"],
  welcome: ["Welcome", "aurora", "welcome", "welcome", "document", "list", "off", "body", "horizontal", "〔 bagian 〕 bergaris samping"],
  vertikal: ["Vertikal", "ocean", "card", "pohon", "image", "button", "off", "body", "vertical", "Tombol cepat tersusun ke bawah"],
  poll: ["Poll", "retro", "daftar", "daftar", "image", "poll", "off", "body", "horizontal", "Kategori dipilih lewat poll"],
  kapsul: ["Kapsul", "arrow", "kapsul", "kapsul", "image", "list", "off", "body", "horizontal", "◖ judul ◗ berbutir bulat"],
  istana: ["Istana", "royal", "istana", "istana", "location", "list", "on", "body", "horizontal", "Bingkai mahkota + offer"],
  gelombang: ["Gelombang", "ocean", "gelombang", "gelombang", "video", "list", "off", "body", "horizontal", "Garis bergelombang"],
  panah: ["Panah", "arrow", "panah", "panah", "document", "list", "off", "body", "horizontal", "➠ judul, ↳ butir"],
  klasik: ["Klasik", "classic", "klasik", "klasik", "legacy", "list", "off", "body", "horizontal", "Menu legacy ┌─「 」"],
  ninja: ["Ninja", "cyberblok", "ninja", "ninja", "location", "list", "off", "body", "horizontal", "⫷ judul ⫸ ringkas"],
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
PACKS.neoxr = { label: "Neoxr (default)", desc: "Lokasi + offer + panel Menu", theme: "neoxr", frame: "card", gaya: "neoxr", header: "location", mode: "list", offer: "on", textIn: "body", layout: "horizontal", set: "cepat", sheet: "on" };
// turunan neoxr: susunan yang belum ada di paket lain
const neo = (label, desc, patch) => ({ ...PACKS.neoxr, label, desc, ...patch });
Object.assign(PACKS, {
  "neoxr-dokumen": neo("Neoxr Dokumen", "Dokumen + offer + panel, tombol tautan", { header: "document", set: "tautan" }),
  "neoxr-produk": neo("Neoxr Produk", "Kartu produk + daftar halaman, tanpa offer", { header: "product", offer: "off", set: "halaman" }),
  "neoxr-gambar": neo("Neoxr Gambar", "Gambar + tombol salin, tanpa offer", { header: "image", offer: "off", sheet: "off", set: "salin" }),
  "neoxr-video": neo("Neoxr Video", "Video + tombol telepon owner", { header: "video", offer: "off", textIn: "footer", set: "telepon" })
});

const extra = (label, theme, frame, gaya, mode, desc) => ({ label, desc, theme, frame, gaya, header: "image", mode, offer: "off", textIn: "body", layout: "horizontal" });
Object.assign(PACKS, {
  katalog: extra("Katalog", "modern", "card", "card", "carousel", "Carousel: kartu geser per kategori"),
  airich: extra("AI Rich", "tech", "klasik", "klasik", "rich", "Rich: tabel kategori + saran")
});

// Paket modern (gaya nexray/neoxr 2026): judul tebal, isi rapat, tanpa hiasan berlebih.
// Disediakan lengkap supaya semua jenis header & mode punya pasangan modern, bukan hanya lokasi/gambar/gif.
const modern = (label, desc, patch) => ({
  label,
  desc,
  theme: "modern",
  frame: "modern",
  gaya: "rapi",
  header: "none",
  mode: "list",
  offer: "off",
  textIn: "body",
  layout: "horizontal",
  set: "cepat",
  ...patch
});
Object.assign(PACKS, {
  modern: modern("Modern", "Judul tebal, tombol cepat, tanpa bingkai", {}),
  "modern-ringkas": modern("Modern Ringkas", "Tanpa header, tombol cepat, paling ringan", { theme: "minimal", mode: "button" }),
  "modern-dokumen": modern("Modern Dokumen", "Header dokumen + daftar halaman", { theme: "paper", header: "document", set: "halaman", sheet: "on" }),
  "modern-produk": modern("Modern Produk", "Kartu produk + offer + daftar", { theme: "neoxr", header: "product", offer: "on", sheet: "on", set: "lengkap" }),
  "modern-gambar": modern("Modern Gambar", "Gambar + tombol salin", { theme: "glass", header: "image", set: "salin" }),
  "modern-video": modern("Modern Video", "Video/GIF + tombol cepat", { theme: "trending", header: "video", set: "cepat" }),
  "modern-lokasi": modern("Modern Lokasi", "Kartu lokasi + offer + panel", { theme: "neoxr", header: "location", offer: "on", sheet: "on" }),
  "modern-a2ui": modern("Modern A2UI", "Kartu A2UI + tombol tautan", { theme: "zen", header: "a2ui", set: "tautan" }),
  "modern-poll": modern("Modern Poll", "Kategori dipilih lewat poll", { theme: "retro", mode: "poll", header: "image" }),
  "modern-rich": modern("Modern Rich", "Tabel rich + saran", { theme: "tech", frame: "plain", mode: "rich" }),
  "modern-carousel": modern("Modern Carousel", "Kartu geser per kategori", { theme: "modern", mode: "carousel", header: "image", set: "saja" }),
  "modern-teks": modern("Modern Teks", "Tanpa tombol, aman semua perangkat", { theme: "minimal", frame: "plain", mode: "text" })
});

PACKS.sapaan = { label: "Sapaan Produk", desc: "Kartu produk + offer + panel halaman", theme: "neoxr", frame: "card", gaya: "sapaan", header: "product", mode: "list", offer: "on", textIn: "body", layout: "horizontal", set: "halaman", sheet: "on" };

const DISTINCT = {
  sirkuit: { set: "cepat" },
  pohon: { set: "saja" },
  sakura: { offer: "on" },
  kutip: { textIn: "footer" },
  welcome: { set: "tautan" },
  kapsul: { sheet: "on" },
  panah: { set: "salin" },
  neon: { sheet: "on" },
  ninja: { set: "telepon" },
  gelombang: { set: "cepat" },
  istana: { sheet: "on" },
  permata: { set: "cepat" }
};
for (const [id, patch] of Object.entries(DISTINCT)) Object.assign(PACKS[id], patch);
// id lama yang dihapus karena kembar tetap dikenali
const OLD_IDS = { galeri: "katalog", konsol: "airich", bintang: "permata", awan: "vertikal", monokrom: "cyber" };

/** Bentuk kiriman menu; bisa dipasangkan dengan SEMUA tampilan di atas: "neon.lokasi-offer". */
const SHAPE_HEADERS = { produk: ["product", "Produk"], gambar: ["image", "Gambar"], lokasi: ["location", "Lokasi"], legacy: ["legacy", "Legacy"], dokumen: ["document", "Dokumen"], video: ["video", "Video"], polos: ["none", "Tanpa header"] };
const SHAPE_EXTRAS = {
  "": ["", {}],
  offer: ["Offer", { offer: "on" }],
  footer: ["isi di footer", { textIn: "footer" }],
  "offer-footer": ["Offer, isi di footer", { offer: "on", textIn: "footer" }],
  tombol: ["tombol cepat", { mode: "button" }],
  "tombol-offer": ["tombol cepat, Offer", { mode: "button", offer: "on" }],
  panel: ["panel Menu", { sheet: "on" }],
  "offer-panel": ["Offer, panel Menu", { offer: "on", sheet: "on" }],
  halaman: ["daftar halaman", { sheet: "on", set: "halaman" }],
  "offer-halaman": ["Offer, daftar halaman", { offer: "on", sheet: "on", set: "halaman" }]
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

/** isi tombol yang bisa dipilih terpisah (bagian ketiga id) */
const SETS = {
  lengkap: "Lengkap", saja: "Daftar saja", cepat: "Menu cepat", tautan: "Saluran + owner",
  salin: "Salin + saluran", telepon: "Telepon owner", halaman: "Daftar halaman"
};

/* ======================= TEMPLATE KUSTOM (buatan sendiri) ======================= */
// Disimpan di app.db.custom.packs: { id: { label, desc, theme, frame, gaya, header, mode, offer, textIn, layout, set, sheet } }
// Dibuat lewat `.setmenu paket simpan <id> [nama]` (menyimpan tampilan yang sedang aktif) atau dashboard › Template kustom.

const PACK_FIELDS = ["theme", "frame", "gaya", "header", "mode", "offer", "textIn", "layout", "set", "sheet"];

function slugId(v) {
  return String(v ?? "")
    .toLowerCase()
    .replaceAll(/[^a-z0-9_-]+/g, "-")
    .replaceAll(/^-+|-+$/g, "")
    .slice(0, 24);
}

/** Paket kustom tersimpan (id → setelan). */
function customPacks() {
  const all = custom.store().packs;
  const out = {};
  for (const [id, p] of Object.entries(all && typeof all === "object" ? all : {})) {
    if (!p || typeof p !== "object") continue;
    const key = slugId(id);
    if (!key) continue;
    out[key] = { ...p, id: key, custom: true };
  }
  return out;
}

/** Semua paket: bawaan + kustom (kustom menang bila id sama). */
const allPacks = () => ({ ...PACKS, ...customPacks() });

/** Normalisasi setelan paket kustom (tanpa menyimpan). */
function normalizePack(input = {}) {
  const id = slugId(input.id || input.label);
  if (!id) throw Object.assign(new Error("ID template wajib diisi."), { status: 400 });
  const combo = { ...getCombo(), ...pickCombo(input) };
  const out = {
    label: String(input.label ?? id).slice(0, 40) || id,
    desc: String(input.desc ?? "Template kustom").slice(0, 120),
    ...combo
  };
  for (const k of ["header", "mode", "offer", "textIn", "set", "sheet", "gaya", "tema"]) {
    if (k === "tema") continue;
    if (k in PARTS && !(out[k] in PARTS[k].options)) out[k] = getCombo()[k];
  }
  if (!["horizontal", "vertical"].includes(out.layout)) out.layout = "horizontal";
  if (out.theme && !custom.listThemes().some(t => t.id === out.theme)) out.theme = custom.activeThemeId();
  if (out.frame && !Object.hasOwn(STYLES, out.frame)) out.frame = "modern";
  out.custom = true;
  return { id, pack: out };
}

const pickCombo = input => Object.fromEntries(Object.entries(input ?? {}).filter(([k]) => k in PARTS || k === "layout" || k === "theme" || k === "frame" || k === "tema"));

/** Simpan template kustom (dari setelan sekarang atau setelan yang dikirim). */
function savePack(input = {}) {
  const { id, pack } = normalizePack(input);
  (custom.store().packs ||= {})[id] = pack;
  custom.save();
  return { id, ...pack };
}

/** Simpan tampilan yang SEDANG aktif sebagai template kustom. */
function saveCurrentPack(input = {}) {
  const combo = getCombo();
  return savePack({
    id: input.id,
    label: input.label,
    desc: input.desc || "Disimpan dari tampilan aktif",
    ...combo,
    theme: combo.tema,
    frame: custom.getTemplate?.()?.style || custom.store()?.tpl?.style || "modern"
  });
}

/** Hapus template kustom (bawaan tidak bisa dihapus). */
function deletePack(id) {
  const key = slugId(id);
  const packs = custom.store().packs || {};
  if (!packs[key])
    throw Object.assign(
      new Error(Object.hasOwn(PACKS, key) ? "Template bawaan tidak bisa dihapus." : "Template kustom tidak ditemukan."),
      { status: Object.hasOwn(PACKS, key) ? 403 : 404 }
    );
  delete packs[key];
  if (custom.store().pack === key) custom.store().pack = "";
  custom.save();
  return { id: key, removed: true };
}

/** "tampilan", "tampilan.bentuk" atau "tampilan.bentuk.tombol" → setelan lengkap; null bila tidak ada */
function resolvePack(id) {
  const [rawLook, shape, set, more] = String(id ?? "").split(".");
  const look = Object.hasOwn(OLD_IDS, rawLook) ? OLD_IDS[rawLook] : rawLook;
  const packs = allPacks();
  if (more !== undefined || !Object.hasOwn(packs, look)) return null;
  if (shape && !Object.hasOwn(SHAPES, shape)) return null;
  if (set && !Object.hasOwn(SETS, set)) return null;
  const bentuk = shape ? SHAPES[shape] : null;
  return {
    ...packs[look],
    ...bentuk?.patch,
    ...(set ? { set } : {}),
    id: [look, shape, set].filter((x, i) => x || (i === 1 && set)).join("."),
    label: [packs[look].label, bentuk?.label, set && SETS[set]].filter(Boolean).join(" · ")
  };
}

/** satu tampilan + satu bentuk secara acak */
function randomPack() {
  const pick = o => Object.keys(o)[Math.floor(Math.random() * Object.keys(o).length)];
  return `${pick(allPacks())}.${pick(SHAPES)}`;
}

/** pemasangan pertama: neoxr, kecuali pemilik sudah pernah mengatur tampilan sendiri */
function applyDefaultPack() {
  const s = custom.store();
  if (s.pack || s.defaultApplied || s.menu || s.tpl || s.activeTheme) return false;
  s.defaultApplied = true;
  applyPack("neoxr");
  return true;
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

export {
  PACKS,
  SHAPES,
  SETS,
  PACK_FIELDS,
  allPacks,
  customPacks,
  normalizePack,
  savePack,
  saveCurrentPack,
  deletePack,
  resolvePack,
  randomPack,
  activePack,
  applyPack,
  applyDefaultPack,
  packSummary
};
