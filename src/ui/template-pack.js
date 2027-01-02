import { smallCaps } from "@/ui/unicode.js";
import { footerOf as unicodeFooter } from "@/ui/unicode.js";
import { app } from "@/core/state.js";
import { PACKS as GAYA } from "@/ui/gaya.js";
// Template paket penuh: SATU pilihan mengatur semuanya sekaligus — tema, bingkai balasan, gaya menu, font,
// header, media, mode & susunan tombol, offer, posisi teks. Dipakai `.setmenu paket` dan dashboard web.
import * as custom from "@/core/custom.js";
import { applyCombo, getCombo, PARTS } from "@/ui/compose.js";
import { STYLES, setTemplate } from "@/ui/template.js";
import { MENU_PRESETS, cleanLayout } from "@/ui/menu-layout.js";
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
  kapsul: ["Kapsul", "arrow", "kapsul", "kapsul", "image", "list", "off", "body", "horizontal", "༼ judul ༽ berbutir bulat"],
  istana: ["Istana", "royal", "istana", "istana", "location", "list", "on", "body", "horizontal", "Bingkai mahkota + offer"],
  gelombang: ["Gelombang", "ocean", "gelombang", "gelombang", "video", "list", "off", "body", "horizontal", "Garis bergelombang"],
  panah: ["Panah", "arrow", "panah", "panah", "document", "list", "off", "body", "horizontal", "➠ judul, ↳ butir"],
  klasik: ["Klasik", "classic", "klasik", "klasik", "legacy", "list", "off", "body", "horizontal", "Menu legacy ┌─「 」"],
  ninja: ["Ninja", "cyberblok", "ninja", "ninja", "location", "list", "off", "body", "horizontal", "᚛ judul ᚜ ringkas"],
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

// Gaya "GIF + ikon" (contoh relayMessage: header videoMessage gifPlayback, body "\u0000", isi menu di footer,
// dua daftar single_select bertitel "\u0000" + CTA ikon tanpa teks, label offer di messageParamsJson).
// Layout-nya diambil dari preset menu-layout "gif.icon" supaya satu sumber dengan .setmenu gif.icon.
Object.assign(PACKS, {
  "gif-ikon": {
    label: "GIF Ikon",
    desc: "Video/GIF header, isi menu di footer, dua daftar ikon + CTA ikon + offer",
    theme: "modern",
    frame: "welcome",
    gaya: "rapi",
    header: "video",
    mode: "list",
    offer: "on",
    textIn: "footer",
    layout: "horizontal",
    sheet: "off",
    gif: true,
    videoUrl: "https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/360/Big_Buck_Bunny_360_10s_1MB.mp4",
    menuLayout: MENU_PRESETS["gif.icon"].menu.layout
  }
});

/* ═════════ TEMPLATE "SIAP PAKAI": matriks lengkap jenis pesan × cara memilih ═════════
   Satu ketuk langsung terpasang utuh (tema + bingkai + header + posisi teks + offer + susunan tombol).
   Sembilan jenis header pesan (produk, gambar, video/GIF, dokumen, lokasi, legacy, offer, A2UI, tanpa header)
   × delapan cara memilih (daftar/tombol × isi di footer/body × mendatar/menurun × offer aktif/mati).
   Empat jenis pesan lain (poll, teks, carousel, rich) punya paket sendiri karena header medianya tidak ikut terkirim. */
const READY_HEADERS = {
  product: "Produk",
  image: "Gambar",
  video: "Video/GIF",
  document: "Dokumen",
  location: "Lokasi",
  legacy: "Legacy",
  offer: "Offer",
  a2ui: "A2UI",
  none: "Tanpa header"
};
// sebutan pendek untuk nama template (batas judul baris WhatsApp 24 huruf)
const READY_SHORT = {
  product: "Produk",
  image: "Gambar",
  video: "Video",
  document: "Dokumen",
  location: "Lokasi",
  legacy: "Legacy",
  offer: "Offer",
  a2ui: "A2UI",
  none: "Polos"
};
const READY_VARIANTS = [
  ["daftar", "Daftar", { mode: "list", textIn: "footer" }, "daftar pilihan, isi menu di footer"],
  ["daftar-body", "Daftar · body", { mode: "list", textIn: "body" }, "daftar pilihan, isi menu di body"],
  ["daftar-turun", "Daftar turun", { mode: "list", textIn: "footer", layout: "vertical" }, "daftar pilihan, tombol menurun"],
  ["daftar-hemat", "Daftar hemat", { mode: "list", textIn: "footer", offer: "off" }, "daftar pilihan tanpa label offer"],
  ["tombol", "Tombol", { mode: "button", textIn: "footer" }, "tombol cepat, isi menu di footer"],
  ["tombol-body", "Tombol · body", { mode: "button", textIn: "body" }, "tombol cepat, isi menu di body"],
  ["tombol-turun", "Tombol turun", { mode: "button", textIn: "footer", layout: "vertical" }, "tombol cepat menurun"],
  ["tombol-hemat", "Tombol hemat", { mode: "button", textIn: "footer", offer: "off" }, "tombol cepat tanpa label offer"]
];
// rotasi tema/bingkai/gaya: tiap template beda tampilan, tidak ada yang kembar
const READY_THEMES = [
  "modern", "neoxr", "sirkuit", "zen", "tech", "aurora", "ocean", "glass",
  "royal", "trending", "stellar", "paper", "arrow", "soft", "minimal", "classic",
  "terminal", "neon", "sakura", "retro", "cyber", "flame", "pixel", "cyberblok"
];
const READY_FRAMES = [
  "modern", "welcome", "yz", "kotak", "elegan", "bintang", "sakura", "bulat",
  "kutip", "terminal", "kapsul", "istana", "gelombang", "panah", "monokrom", "klasik",
  "ninja", "awan", "petir", "permata", "crimson", "oracle", "glitch", "runic",
  "obsidian", "vapor", "mirage", "eclipse", "phantom", "monolith", "void", "titanium",
  "inferno", "codex", "onyx", "kord", "arcade", "matrix", "samurai", "ghost",
  "classy", "freeway", "tree", "nexray", "daftar", "pong", "plain", "card", "neon"
];
const READY_GAYA = [
  "rapi", "ringkas", "elegan", "kotak", "pohon", "bintang", "neon", "sakura",
  "bulat", "minimal", "kutip", "terminal", "welcome", "sirkuit", "daftar", "cabang",
  "nexray", "kapsul", "istana", "gelombang", "panah", "klasik", "ninja", "awan",
  "petir", "permata", "sapaan"
];
const READY_SETS = ["lengkap", "cepat", "tautan", "salin", "telepon", "halaman", "saja"];

/** Bangun seluruh keluarga template "siap-…" (76 paket): matriks header × cara memilih + 4 jenis pesan khusus. */
function buildReadyPacks() {
  const out = {};
  const headers = Object.keys(READY_HEADERS);
  headers.forEach((h, hi) => {
    READY_VARIANTS.forEach(([suffix, vlabel, patch, note], vi) => {
      const n = hi * READY_VARIANTS.length + vi;
      out[`siap-${h}-${suffix}`] = {
        label: `${READY_SHORT[h] || READY_HEADERS[h]} · ${vlabel}`,
        desc: `Siap pakai: ${note}`,
        ready: true,
        theme: READY_THEMES[n % READY_THEMES.length],
        frame: READY_FRAMES[(n * 7) % READY_FRAMES.length],
        gaya: READY_GAYA[(n * 5) % READY_GAYA.length],
        header: h,
        mode: patch.mode,
        offer: patch.offer || "on",
        textIn: patch.textIn,
        layout: patch.layout || "horizontal",
        set: READY_SETS[n % READY_SETS.length],
        sheet: "off"
      };
    });
  });
  // jenis pesan yang tidak memakai header media: poll, teks, carousel, rich
  [
    ["poll", "Poll", "kategori dipilih lewat poll, satu pesan"],
    ["teks", "Teks", "tanpa tombol, paling aman di semua perangkat"],
    ["carousel", "Carousel", "kartu geser per kategori"],
    ["rich", "Rich", "tabel kategori + saran perintah"]
  ].forEach(([mode, label, note], i) => {
    const n = headers.length * READY_VARIANTS.length + i;
    out[`siap-${mode}`] = {
      label: `Siap · ${label}`,
      desc: `Siap pakai: ${note}`,
      ready: true,
      theme: READY_THEMES[n % READY_THEMES.length],
      frame: READY_FRAMES[(n * 7) % READY_FRAMES.length],
      gaya: READY_GAYA[(n * 5) % READY_GAYA.length],
      header: "none",
      mode,
      offer: "off",
      textIn: "body",
      layout: "horizontal",
      set: "lengkap",
      sheet: "off"
    };
  });
  return out;
}

Object.assign(PACKS, buildReadyPacks());

/** Ringkasan keluarga template siap pakai untuk menu & dashboard. */
function readyPacks() {
  const all = allPacks();
  return Object.fromEntries(Object.entries(all).filter(([id]) => id.startsWith("siap-")));
}

// Variasi lanjutan: kawai / cool / retro / bisnis, tiap paket beda tema + bingkai + header + mode + offer
Object.assign(PACKS, {
  "kawai-manis": modern("Kawai Manis", "Pastel sakura, offer manis, daftar halaman", { theme: "sakura", frame: "sakura", header: "image", offer: "on", sheet: "on", set: "halaman" }),
  "kawai-poll": modern("Kawai Poll", "Bunga + kategori lewat poll", { theme: "soft", frame: "bulat", header: "image", mode: "poll" }),
  "kawai-kartu": modern("Kawai Kartu", "Kartu geser warna lembut", { theme: "soft", frame: "kapsul", header: "image", mode: "carousel", set: "saja" }),
  "kawai-teks": modern("Kawai Teks", "Teks manis tanpa tombol, aman semua perangkat", { theme: "sakura", frame: "sakura", mode: "text" }),
  "cool-gelap": modern("Cool Gelap", "Neon gelap, tombol cepat, rapat", { theme: "cyberblok", frame: "neon", header: "none", set: "cepat" }),
  "cool-video": modern("Cool Video", "Video/GIF + bingkai petir", { theme: "aurora", frame: "petir", header: "video", offer: "on", set: "cepat" }),
  "cool-panel": modern("Cool Panel", "Header gambar + panel Menu + offer", { theme: "stellar", frame: "elegan", header: "image", offer: "on", sheet: "on", set: "lengkap" }),
  "cool-rich": modern("Cool Rich", "Tabel rich bertema gelap + saran", { theme: "tech", frame: "terminal", mode: "rich" }),
  "retro-arcade": modern("Retro Arcade", "Piksel + daftar halaman", { theme: "pixel", frame: "klasik", header: "legacy", set: "halaman", sheet: "on" }),
  "retro-teks": modern("Retro Teks", "Terminal klasik tanpa tombol", { theme: "terminal", frame: "terminal", mode: "text" }),
  "bisnis-katalog": modern("Bisnis Katalog", "Kartu produk + offer + panel, rapi", { theme: "royal", frame: "card", header: "product", offer: "on", sheet: "on", set: "lengkap" }),
  "bisnis-dokumen": modern("Bisnis Dokumen", "Dokumen resmi + daftar halaman", { theme: "paper", frame: "daftar", header: "document", set: "halaman", sheet: "on" }),
  "zen-minimal": modern("Zen Minimal", "Hening: judul tipis, satu baris tombol", { theme: "zen", frame: "plain", header: "none", mode: "button", set: "saja" }),
  "ocean-lokasi": modern("Ocean Lokasi", "Kartu lokasi + panel, nuansa laut", { theme: "ocean", frame: "gelombang", header: "location", offer: "on", sheet: "on" })
});

// ── Desain baru (referensi desain menu SUKUNA_MD / neoxr / nexray 2026) ──
// Tiap desain memakai bingkai pesan yang belum dipakai paket lain, jadi tidak ada yang tampak kembar.
const design = (label, desc, patch) => ({ label, desc, theme: "modern", frame: "modern", gaya: "rapi", header: "image", mode: "list", offer: "off", textIn: "body", layout: "horizontal", ...patch });
Object.assign(PACKS, {
  crimson: design("Crimson", "Merah tegas, offer aktif, tombol cepat", { theme: "flame", frame: "crimson", gaya: "tegas", header: "image", mode: "list", offer: "on", set: "cepat" }),
  oracle: design("Oracle", "Krem tenang, dokumen + tombol tautan", { theme: "zen", frame: "oracle", gaya: "elegan", header: "document", set: "tautan", listStyle: "bullets" }),
  glitch: design("Glitch", "Cyber menyala, video + tombol salin", { theme: "cyberblok", frame: "glitch", gaya: "terminal", header: "video", mode: "button", set: "salin" }),
  runic: design("Runic", "Retro rune, menu legacy ringkas", { theme: "retro", frame: "runic", gaya: "kutip", header: "legacy", set: "saja", listStyle: "compact" }),
  obsidian: design("Obsidian", "Hitam polos, teks saja paling ringan", { theme: "terminal", frame: "obsidian", gaya: "minimal", header: "none", mode: "text", set: "saja" }),
  vapor: design("Vapor", "Piksel ungu, kategori lewat poll", { theme: "pixel", frame: "vapor", gaya: "neon", header: "image", mode: "poll", offer: "on" }),
  mirage: design("Mirage", "Kaca bening, kartu produk + panel Menu", { theme: "glass", frame: "mirage", gaya: "kutip", header: "product", set: "halaman", sheet: "on" }),
  eclipse: design("Eclipse", "Bintang gelap, dokumen + offer lengkap", { theme: "stellar", frame: "eclipse", gaya: "elegan", header: "document", offer: "on", set: "lengkap" }),
  phantom: design("Phantom", "Minimalis samar, tanpa header", { theme: "minimal", frame: "phantom", gaya: "minimal", header: "none", set: "cepat" }),
  monolith: design("Monolith", "Teknis blok, lokasi + tombol telepon", { theme: "tech", frame: "monolith", gaya: "terminal", header: "location", mode: "button", set: "telepon" }),
  void: design("Void", "Cyber kosong, carousel kartu geser", { theme: "cyber", frame: "void", gaya: "sirkuit", header: "image", mode: "carousel", set: "saja" }),
  titanium: design("Titanium", "Logam rapi, tabel rich", { theme: "modern", frame: "titanium", gaya: "rapi", header: "document", mode: "rich", set: "saja" }),
  inferno: design("Inferno", "Api oranye, video + offer", { theme: "flame", frame: "inferno", gaya: "petir", header: "video", offer: "on", set: "cepat" }),
  codex: design("Codex", "Kertas kuno, dokumen + daftar halaman", { theme: "paper", frame: "codex", gaya: "daftar", header: "document", set: "halaman", listStyle: "bullets" }),
  onyx: design("Onyx", "Sirkuit gelap, lokasi + panel Menu", { theme: "sirkuit", frame: "onyx", gaya: "sirkuit", header: "location", set: "lengkap", sheet: "on" }),
  kord: design("Kord", "Panah lurus, tombol tautan", { theme: "arrow", frame: "kord", gaya: "panah", header: "image", mode: "button", set: "tautan" }),
  arcade: design("Arcade", "Piksel 8-bit, legacy + offer", { theme: "pixel", frame: "arcade", gaya: "kapsul", header: "legacy", offer: "on", set: "salin" }),
  matrix: design("Matrix", "Hijau kode, tombol cepat", { theme: "terminal", frame: "matrix", gaya: "terminal", header: "none", mode: "button", set: "cepat" }),
  samurai: design("Samurai", "Lembut tegas, daftar rapat", { theme: "soft", frame: "samurai", gaya: "ringkas", header: "image", set: "saja", listStyle: "compact" }),
  ghost: design("Ghost", "Trendi samar, kategori lewat poll", { theme: "trending", frame: "ghost", gaya: "kutip", header: "document", mode: "poll", set: "saja" }),
  classy: design("Classy", "Royal klasik, produk + offer + panel", { theme: "royal", frame: "classy", gaya: "istana", header: "product", offer: "on", sheet: "on" }),
  freeway: design("Freeway", "Laut tenang, lokasi + telepon owner", { theme: "ocean", frame: "freeway", gaya: "gelombang", header: "location", set: "telepon" })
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

const PACK_FIELDS = ["theme", "frame", "gaya", "header", "mode", "offer", "textIn", "layout", "set", "sheet", "listStyle", "menuLayout", "gif", "videoUrl"];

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
  if (out.listStyle && !["tree", "compact", "bullets"].includes(out.listStyle)) out.listStyle = "tree";
  // layout lanjutan (daftar ikon, teks di footer, offer, CTA ikon) ikut tersimpan pada template kustom
  if (input.menuLayout && typeof input.menuLayout === "object") out.menuLayout = cleanLayout(input.menuLayout);
  if (input.gif != null) out.gif = input.gif !== false;
  if (input.videoUrl) out.videoUrl = String(input.videoUrl).slice(0, 500);
  out.custom = true;
  return { id, pack: out };
}

const pickCombo = input => Object.fromEntries(Object.entries(input ?? {}).filter(([k]) => k in PARTS || ["layout", "theme", "frame", "tema", "listStyle"].includes(k)));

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
  const menu = custom.getMenu();
  return savePack({
    id: input.id,
    label: input.label,
    desc: input.desc || "Disimpan dari tampilan aktif",
    ...(menu.layout?.enabled ? { menuLayout: menu.layout, gif: menu.gif, videoUrl: menu.videoUrl } : {}),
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
  applyPack("unicode");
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
  applyCombo({ header: p.header, mode: p.mode, offer: p.offer, textIn: p.textIn, set: p.set || "lengkap", sheet: p.sheet || "off", format: p.mode === "text" ? "auto" : p.header === "legacy" ? "legacy" : "cta", scope: custom.store().offer?.scope || "menu", gaya: p.gaya }, { full: true });
  if (p.listStyle) custom.setMenu({ ...custom.getMenu(), listStyle: p.listStyle });
  // tema/font per kategori TIDAK direset: setelan itu milik pengguna dan harus tetap menang di menu kategori
  custom.setStyle({ ...custom.getStyle(), themeOnPlugins: true });
  custom.setActiveTheme(p.theme);
  setTemplate({ style: p.frame });
  setLook({ layout: p.layout, labels: "bersih" });
  // layout lanjutan: paket berlayout menyalakannya, paket lain mematikannya agar setelan lama tidak tertinggal
  const now = custom.getMenu();
  custom.setMenu({
    ...now,
    // layout aktif: tombol diambil apa adanya dari layout (bukan dari susunan paket) dan header tidak ditimpa variasi teks
    ...(p.menuLayout ? { compose: false, variant: "custom" } : {}),
    layout: p.menuLayout ? { ...cleanLayout(p.menuLayout), enabled: true } : { ...now.layout, enabled: false },
    ...(p.gif != null ? { gif: p.gif !== false } : {}),
    ...(p.videoUrl ? { videoUrl: p.videoUrl } : {})
  });
  custom.setButtons({ mode: "type", horizontal: p.layout === "horizontal", categories: {}, plugins: {} });
  custom.store().pack = p.id;
  custom.store().packFooter = footerOf(p);
  custom.save();
  return p;
}

/* ── paket untuk gaya di ui/gaya.js: tiap paket beda header + isi + footer + tombol ── */
Object.assign(PACKS, {
  pro: design("Pro Modern", "Gambar + tombol cepat, tanpa offer", { theme: "classic", frame: "pro", gaya: "pro", header: "image", set: "cepat" }),
  bingkai: design("Bingkai Video", "Video + daftar di footer + offer", { theme: "classic", frame: "kotak", gaya: "bingkai", header: "video", offer: "on", textIn: "footer" }),
  unicode: design("Kartu Unicode", "Bingkai ╭╰ + butir + judul pilihan", { theme: "classic", frame: "unicode", gaya: "unicode", header: "image", set: "cepat" }),
  shizuku: design("Shizuku", "Info & statistik + tombol Tap Here (Website, command)", { theme: "classic", frame: "unicode", gaya: "shizuku", header: "image", set: "saja" }),
  legacyhd: design("Legacy HD", "Kartu lokasi + tombol legacy Pilih Menu & Owner", { theme: "classic", frame: "unicode", gaya: "legacyhd", header: "legacy", set: "saja" }),
  polos: design("Tanpa gaya", "Teks apa adanya, tanpa header & tombol", { theme: "classic", frame: "polos", gaya: "rapi", header: "none", mode: "text" })
});
{
  const HEAD = ["image", "location", "document", "product", "video", "none"];
  const SET = ["lengkap", "cepat", "tautan", "salin", "telepon", "saja"];
  Object.entries(GAYA)
    .filter(([id]) => !Object.hasOwn(PACKS, id))
    .forEach(([id, [label, theme, frame, gaya]], i) => {
      PACKS[id] = design(label, `Gaya ${label}`, { theme, frame, gaya, header: HEAD[i % 6], set: SET[(i + 2) % 6], offer: i % 3 === 0 ? "on" : "off" });
    });
}

/* footer khas per paket ({bot} = nama bot, {ver} = versi); paket lain: "nama bot · nama paket" */
const FOOTERS = {
  pro: "{bot} · v{ver}",
  neoxr: "{bot} — neoxr",
  nexray: "ᴘᴏᴡᴇʀᴇᴅ ʙʏ {bot}",
  bingkai: "╰ {bot} ╯",
  polos: "{bot}"
};
const footerOf = p =>
  p.id === "shizuku" ? smallCaps(`bot whatsapp by ${app.config?.author?.name || app.config?.name || "Bot"}`)
    : p.id === "legacyhd" ? `© ${app.config?.name || "Bot"}`
    : p.id === "unicode" ? unicodeFooter(app.config?.name || "Bot") : (FOOTERS[p.id] ?? `{bot} · ${p.label}`)
    .replaceAll("{bot}", app.config?.name || "Bot")
    .replaceAll("{ver}", app.config?.version || "2.0.0");

/** kembali ke tampilan bawaan: semua pilihan tampilan dihapus, template kustom tersimpan tidak disentuh */
function resetLook() {
  const s = custom.store();
  for (const k of ["unicode", "menu", "menuStyle", "tpl", "activeTheme", "offer", "pack", "packFooter", "buttonFormat", "look", "font", "categoryFonts", "categoryThemes"])
    if (k === "tpl") delete s.tpl?.style;
    else delete s[k];
  return applyPack("unicode");
}

/** keterangan isi paket (untuk bot & web) */
const packSummary = p => `${p.frame ? STYLES[p.frame].split(" ")[0] + " · " : ""}${PARTS.header.options[p.header]} · ${PARTS.mode.options[p.mode]}${p.offer === "on" ? " · Offer" : ""}${p.listStyle ? " · " + p.listStyle : ""}`;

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
  resetLook,
  applyDefaultPack,
  packSummary,
  READY_HEADERS,
  READY_SHORT,
  READY_VARIANTS,
  readyPacks
};
