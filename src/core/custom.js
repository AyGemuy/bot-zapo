// Kustomisasi bot lewat dashboard web: tema pesan, template event grup, tampilan/mode menu, profil, saklar fitur.
// Semua disimpan di app.db.custom (ikut database: Turso/SQLite) dan dibaca saat pesan dibangun — tanpa restart.
import { resolveGaya } from "@/ui/gaya.js";
import { pretty } from "@/ui/pro.js";
import { frameUnicode, modernize } from "@/ui/unicode.js";
import { mentionSender, tightenTitles } from "@/ui/responsive.js";
import { polish } from "@/ui/tidy-text.js";
import { FRAMES } from "@/ui/frame.js";
import db from "@/db/index.js";
import * as fakeThumb from "@/media/fake-thumb.js";
import { applyBrand, BRAND_DEFAULTS, brandSettings } from "@/ui/brand.js";
import * as consoleTheme from "@/ui/console.js";
import {
  BUTTON_TYPES,
  cleanLayout,
  cleanSub,
  MENU_PRESETS,
  MENU_QUOTE_KINDS,
  SUB_STYLES
} from "@/ui/menu-layout.js";
import {
  BAR_STYLE_IDS,
  reactBase,
  getReactions,
  isEmoji,
  LOADING_DEFAULTS,
  REACTION_DEFAULTS,
  REACTION_KEYS,
  REACTION_MODES
} from "@/ui/status.js";
import * as style from "@/ui/style.js";
import { app } from "@/core/state.js";

/* ======================= TEMA ======================= */
// titleStyle: spaced = "W E L C O M E" | bold = *Welcome* | plain = Welcome
const BUILTIN_THEMES = {
  sirkuit: {
    id: "sirkuit",
    name: "Sirkuit",
    titleStyle: "spaced",
    dash: "乂",
    top: "╭┈",
    mid: "│",
    end: "╰┈",
    bullet: "›",
    quoteOpen: "",
    quoteClose: "",
    footer: ""
  },
  classic: {
    id: "classic",
    name: "Klasik",
    titleStyle: "spaced",
    dash: "–",
    top: "┌",
    mid: "│",
    end: "└",
    bullet: "◦",
    quoteOpen: "“",
    quoteClose: "”",
    footer: ""
  },
  minimal: {
    id: "minimal",
    name: "Minimal",
    titleStyle: "bold",
    dash: "",
    top: "•",
    mid: "•",
    end: "•",
    bullet: "",
    quoteOpen: "",
    quoteClose: "",
    footer: ""
  },
  neon: {
    id: "neon",
    name: "Neon",
    titleStyle: "spaced",
    dash: "✦",
    top: "╭",
    mid: "│",
    end: "╰",
    bullet: "➤",
    quoteOpen: "«",
    quoteClose: "»",
    footer: ""
  },
  neoxr: {
    id: "neoxr",
    name: "Neoxr",
    titleStyle: "spaced",
    dash: "乂",
    top: "┌",
    mid: "│",
    end: "└",
    bullet: "◦",
    quoteOpen: "",
    quoteClose: "",
    footer: ""
  },
  modern: {
    id: "modern",
    name: "Modern",
    titleStyle: "bold",
    dash: "◆",
    top: "╭",
    mid: "│",
    end: "╰",
    bullet: "›",
    quoteOpen: "",
    quoteClose: "",
    footer: ""
  },
  arrow: {
    id: "arrow",
    name: "Arrow",
    titleStyle: "bold",
    dash: "➤",
    top: "┌",
    mid: "├",
    end: "└",
    bullet: "»",
    quoteOpen: "❝",
    quoteClose: "❞",
    footer: ""
  },
  royal: {
    id: "royal",
    name: "Royal",
    titleStyle: "spaced",
    dash: "♛",
    top: "╔",
    mid: "║",
    end: "╚",
    bullet: "✦",
    quoteOpen: "『",
    quoteClose: "』",
    footer: ""
  },
  tech: {
    id: "tech",
    name: "Tech",
    titleStyle: "plain",
    dash: "▣",
    top: "┏",
    mid: "┣",
    end: "┗",
    bullet: "▸",
    quoteOpen: "[",
    quoteClose: "]",
    footer: ""
  },
  trending: {
    id: "trending",
    name: "Trending",
    titleStyle: "bold",
    dash: "🔥",
    top: "╭─",
    mid: "│",
    end: "╰─",
    bullet: "✦",
    quoteOpen: "",
    quoteClose: "",
    footer: ""
  },
  glass: {
    id: "glass",
    name: "Glass",
    titleStyle: "plain",
    dash: "◆",
    top: "┏━",
    mid: "┃",
    end: "┗━",
    bullet: "▹",
    quoteOpen: "",
    quoteClose: "",
    footer: ""
  },
  sakura: {
    id: "sakura",
    name: "Sakura",
    titleStyle: "bold",
    dash: "🌸",
    top: "╭🌸",
    mid: "┊",
    end: "╰🌸",
    bullet: "❀",
    quoteOpen: "「",
    quoteClose: "」",
    footer: ""
  },
  terminal: {
    id: "terminal",
    name: "Terminal",
    titleStyle: "plain",
    dash: ">",
    top: "┌─[",
    mid: "│",
    end: "└─[",
    bullet: "$",
    quoteOpen: "`",
    quoteClose: "`",
    footer: ""
  },
  retro: {
    id: "retro",
    name: "Retro",
    titleStyle: "spaced",
    dash: "✦",
    top: "╔═",
    mid: "║",
    end: "╚═",
    bullet: "»",
    quoteOpen: "«",
    quoteClose: "»",
    footer: ""
  },
  zen: {
    id: "zen",
    name: "Zen",
    titleStyle: "plain",
    dash: "〜",
    top: "︵",
    mid: "︱",
    end: "︶",
    bullet: "・",
    quoteOpen: "『",
    quoteClose: "』",
    footer: ""
  },
  cyber: {
    id: "cyber",
    name: "Cyber",
    titleStyle: "bold",
    dash: "༒",
    top: "╭─",
    mid: "│",
    end: "╰─",
    bullet: "⌁",
    quoteOpen: "⟦",
    quoteClose: "⟧",
    footer: ""
  },
  paper: {
    id: "paper",
    name: "Paper",
    titleStyle: "plain",
    dash: "—",
    top: "┏",
    mid: "┃",
    end: "┗",
    bullet: "¶",
    quoteOpen: "❛❛",
    quoteClose: "❜❜",
    footer: ""
  },
  stellar: {
    id: "stellar",
    name: "Stellar",
    titleStyle: "spaced",
    dash: "✦",
    top: "ᛝ･ﾟ:*",
    mid: "⋆",
    end: "*:･ﾟᛝ",
    bullet: "༒",
    quoteOpen: "﹝",
    quoteClose: "﹞",
    footer: ""
  },
  ocean: {
    id: "ocean",
    name: "Ocean",
    titleStyle: "bold",
    dash: "≈",
    top: "≋≋",
    mid: "≋",
    end: "≋≋",
    bullet: "◌",
    quoteOpen: "❮",
    quoteClose: "❯",
    footer: ""
  },
  flame: {
    id: "flame",
    name: "Flame",
    titleStyle: "bold",
    dash: "🔥",
    top: "┏🔥",
    mid: "┃",
    end: "┗🔥",
    bullet: "➤",
    quoteOpen: "❝",
    quoteClose: "❞",
    footer: ""
  },
  pixel: {
    id: "pixel",
    name: "Pixel",
    titleStyle: "plain",
    dash: "▪",
    top: "╭",
    mid: "│",
    end: "╰",
    bullet: "▫",
    quoteOpen: "[",
    quoteClose: "]",
    footer: ""
  },
  aurora: {
    id: "aurora",
    name: "Aurora",
    titleStyle: "spaced",
    dash: "۞",
    top: "╭┈",
    mid: "┊",
    end: "╰┈",
    bullet: "❖",
    quoteOpen: "",
    quoteClose: "",
    footer: ""
  },
  cyberblok: {
    id: "cyberblok",
    name: "Cyber Blok",
    titleStyle: "spaced",
    dash: "᚛᚜",
    top: "╭",
    mid: "│",
    end: "╰",
    bullet: "▪",
    quoteOpen: "",
    quoteClose: "",
    footer: ""
  },
  soft: {
    id: "soft",
    name: "Soft",
    titleStyle: "bold",
    dash: "🌸",
    top: "┏",
    mid: "┃",
    end: "┗",
    bullet: "❀",
    quoteOpen: "❝",
    quoteClose: "❞",
    footer: ""
  }
};

// Tema bot → tema konsol yang serasi (tema buatan sendiri tanpa pasangan tidak mengubah konsol)
const CONSOLE_PAIR = { minimal: "mono" };

/* ======================= EVENT GRUP ======================= */
const EVENT_ACTIONS = {
  add: "Welcome (member masuk)",
  remove: "Leave (member keluar)",
  promote: "Promote (jadi admin)",
  demote: "Demote (dicabut admin)",
  join: "Sapaan bot (bot masuk grup)"
};

/* ======================= MENU ======================= */
const MENU_VARS = [
  "greeting",
  "user",
  "name",
  "bot",
  "version",
  "prefix",
  "runtime",
  "categories",
  "commands",
  "limit",
  "level",
  "status",
  "footer",
  "date",
  "time"
];

const MENU_MODES = {
  list: "Daftar (single select)",
  button: "Tombol (quick reply)",
  poll: "Poll (pilih = jalankan)",
  text: "Teks biasa",
  carousel: "Carousel (kartu geser per kategori)",
  rich: "Rich (tabel + saran perintah)"
};

/** Jenis header pesan menu (gambar / dokumen / lokasi / penawaran terbatas / kartu A2UI / tanpa header). */
const MENU_HEADERS = {
  product: "Kartu produk",
  image: "Gambar",
  video: "Video / GIF",
  document: "Dokumen",
  location: "Lokasi (tombol CTA)",
  legacy: "Legacy: lokasi + 2 tombol asli",
  offer: "Offer (penawaran)",
  a2ui: "Kartu A2UI",
  none: "Tanpa header"
};

/** Gaya daftar perintah di allmenu: tree = ┌│└ per perintah, compact = satu baris per kategori, bullets = daftar bullet tema. */
const MENU_LISTS = {
  tree: "Pohon (┌│└)",
  compact: "Ringkas (satu baris)",
  bullets: "Bullet tema"
};

/* ======================= QUOTE / REPLY (normal | fake | random) ======================= */
// Berlaku untuk SEMUA balasan bot yang mengutip pesan pengguna (ctx.reply, sock.sendMessage {quoted}, plugin apa pun).
const QUOTE_MODES = {
  normal: "Normal (kutip pesan pengguna)",
  fake: "Fake quote (kutip pesan palsu)",
  random: "Acak (normal / fake bergantian)"
};

const QUOTE_KINDS = {
  text: "Teks",
  contact: "Kontak",
  location: "Lokasi",
  order: "Pesanan",
  document: "Dokumen (pdf/docx/xlsx/…)",
  image: "Gambar (preview)",
  video: "Video (preview)"
};

const QUOTE_EXTS = fakeThumb.EXTS;

const QUOTE_VARS = ["name", "number", "text", "bot", "command", "date", "time"];

const DEFAULT_FAKES = [
  { id: "bot-contact", name: "{bot}", kind: "contact", number: "", text: "", enabled: true },
  {
    id: "verified",
    name: "WhatsApp",
    kind: "text",
    number: "0",
    text: "✓ Pesan terverifikasi",
    enabled: true
  },
  { id: "order", name: "{bot}", kind: "order", number: "", text: "Pesanan: {text}", enabled: true },
  { id: "echo", name: "{name}", kind: "text", number: "", text: "{text}", enabled: false },
  {
    id: "doc-docx",
    name: "{bot} Laporan",
    kind: "document",
    ext: "docx",
    number: "",
    text: "",
    enabled: true
  },
  {
    id: "doc-pdf",
    name: "{bot} Katalog",
    kind: "document",
    ext: "pdf",
    number: "",
    text: "Pratinjau dokumen",
    enabled: true
  },
  { id: "photo", name: "{bot}", kind: "image", number: "", text: "{bot} • {name}", enabled: true }
];

/* ======================= REAKSI STATUS ======================= */
const LOADING_NUM = {
  width: [4, 30],
  interval: [800, 10000],
  maxEdits: [1, 200],
  timeout: [5000, 600000]
};

function clone(o) {
  return JSON.parse(JSON.stringify(o));
}

function str(v, max = 4000) {
  return typeof v === "string" ? v.slice(0, max) : "";
}

function store() {
  return ((app.db ||= {}).custom ||= {});
}

function save() {
  try {
    db.write(app.db);
  } catch {}
}

function listThemes() {
  const custom = store().themes || {};
  const out = {};
  for (const [id, t] of Object.entries(BUILTIN_THEMES))
    out[id] = {
      ...t,
      modified: Boolean(custom[id]),
      ...(custom[id] ?? {}),
      id,
      builtin: true
    };
  for (const [id, t] of Object.entries(custom))
    if (!BUILTIN_THEMES[id]) out[id] = { ...t, id, builtin: false };
  return Object.values(out);
}

function activeThemeId() {
  const id = store().activeTheme;
  return listThemes().some(t => t.id === id) ? id : "classic";
}

function activeTheme() {
  return listThemes().find(t => t.id === activeThemeId()) || BUILTIN_THEMES.classic;
}

function clean1(v, d = "", n = 8) {
  return typeof v === "string" ? v.slice(0, n) : d;
}

/** Normalisasi input tema (tanpa menyimpan) — dipakai upsertTheme & pratinjau realtime. */
function normalizeTheme(input = {}) {
  const id = String(input.id || input.name || "")
    .toLowerCase()
    .replaceAll(/[^a-z0-9_-]+/g, "-")
    .replaceAll(/^-+|-+$/g, "")
    .slice(0, 32);
  if (!id) throw Object.assign(new Error("Nama/ID tema wajib diisi."), { status: 400 });
  const base = BUILTIN_THEMES[id] || BUILTIN_THEMES.classic;
  const t = {
    id,
    name: str(input.name, 40) || id,
    titleStyle: ["spaced", "bold", "plain"].includes(input.titleStyle)
      ? input.titleStyle
      : base.titleStyle,
    dash: clean1(input.dash, base.dash),
    top: clean1(input.top, base.top),
    mid: clean1(input.mid, base.mid),
    end: clean1(input.end, base.end),
    bullet: clean1(input.bullet, base.bullet),
    quoteOpen: clean1(input.quoteOpen, base.quoteOpen),
    quoteClose: clean1(input.quoteClose, base.quoteClose),
    footer: str(input.footer, 200)
  };
  return t;
}

function upsertTheme(input) {
  const t = normalizeTheme(input);
  (store().themes ||= {})[t.id] = t;
  save();
  return t;
}

function deleteTheme(id) {
  const th = store().themes || {};
  if (!th[id])
    throw Object.assign(
      new Error(
        BUILTIN_THEMES[id]
          ? "Tema bawaan tidak bisa dihapus (hanya reset perubahan)."
          : "Tema tidak ditemukan."
      ),
      { status: 404 }
    );
  delete th[id];
  if (store().activeTheme === id && !BUILTIN_THEMES[id]) store().activeTheme = "classic";
  save();
}

function consolePairOf(id) {
  const c = CONSOLE_PAIR[id] || id;
  return consoleTheme.CONSOLE_THEME_IDS.includes(c) ? c : null;
}

function syncConsoleOn() {
  return store().syncConsole !== false;
}

/** Terapkan pasangan konsol dari tema bot aktif bila sinkron aktif (default aktif). */
function syncCon() {
  if (!syncConsoleOn()) return null;
  const pair = consolePairOf(activeThemeId());
  if (pair) {
    store().consoleTheme = pair;
    consoleTheme.setConTheme(pair);
  }
  return pair;
}

function setActiveTheme(id) {
  if (!listThemes().some(t => t.id === id))
    throw Object.assign(new Error("Tema tidak ditemukan."), { status: 404 });
  store().activeTheme = id;
  syncCon();
  save();
}

function spaced(s) {
  return String(s)
    .toUpperCase()
    .split(/\s+/)
    .map(w => [...w].join(" "))
    .join("  ");
}

function title(text, th = activeTheme()) {
  return th.titleStyle === "spaced"
    ? spaced(text)
    : th.titleStyle === "bold"
      ? `*${text}*`
      : String(text);
}

function heading(text, th = activeTheme()) {
  return `${th.dash ? th.dash + "  " : ""}${title(text, th)}`;
}

/** rows: [[label, value], …] → kotak bergaya tema */
function box(rows, th = activeTheme()) {
  return rows
    .map(([l, v], i) => {
      const mark = rows.length === 1 || i === rows.length - 1 ? th.end : i === 0 ? th.top : th.mid;
      return `${mark}${mark ? "  " : ""}${th.bullet ? th.bullet + "  " : ""}*${l}* : ${v}`;
    })
    .join("\n");
}

/** daftar baris tanpa label, bergaya tema */
function lines(arr, th = activeTheme()) {
  return arr
    .map((t, i) => {
      const mark = arr.length === 1 || i === arr.length - 1 ? th.end : i === 0 ? th.top : th.mid;
      return `${mark}${mark ? "  " : ""}${th.bullet ? th.bullet + "  " : ""}${t}`;
    })
    .join("\n");
}

function quote(t, th = activeTheme()) {
  return `${th.quoteOpen}${th.quoteOpen ? " " : ""}${t}${th.quoteClose ? " " : ""}${th.quoteClose}`;
}

/* ======================= GAYA TEKS (font) ======================= */
function cleanMap(m, ok) {
  return Object.fromEntries(
    Object.entries(m && typeof m === "object" ? m : {})
      .filter(([k, v]) => k && ok(String(v)))
      .slice(0, 60)
      .map(([k, v]) => [String(k).slice(0, 30), String(v)])
  );
}

function getStyle() {
  const f = store().font;
  const pair = syncConsoleOn() ? consolePairOf(activeThemeId()) : null;
  const ct =
    pair ||
    (consoleTheme.CONSOLE_THEME_IDS.includes(store().consoleTheme)
      ? store().consoleTheme
      : consoleTheme.conTheme().id);
  return {
    consoleTheme: ct,
    syncConsole: syncConsoleOn(),
    tidyText: store().tidyText !== false,
    textStandard: store().textStandard !== false,
    font: style.FONT_IDS.includes(f) ? f : "normal",
    themeOnPlugins: store().themeOnPlugins !== false,
    categoryThemes: cleanMap(store().categoryThemes, v => listThemes().some(t => t.id === v)),
    categoryFonts: cleanMap(store().categoryFonts, v => style.FONT_IDS.includes(v))
  };
}

function setStyle(input = {}) {
  const font = style.FONT_IDS.includes(input.font) ? input.font : "normal";
  const st = store();
  st.font = font;
  st.themeOnPlugins = input.themeOnPlugins !== false;
  if (input.categoryThemes)
    st.categoryThemes = cleanMap(input.categoryThemes, v => listThemes().some(t => t.id === v));
  if (input.categoryFonts)
    st.categoryFonts = cleanMap(input.categoryFonts, v => style.FONT_IDS.includes(v));
  if (typeof input.syncConsole === "boolean") st.syncConsole = input.syncConsole;
  if (typeof input.tidyText === "boolean") st.tidyText = input.tidyText;
  if (typeof input.textStandard === "boolean") st.textStandard = input.textStandard;
  // memilih tema konsol manual = melepas sinkron (kecuali sinkron diminta aktif di permintaan yang sama)
  if (
    consoleTheme.CONSOLE_THEME_IDS.includes(input.consoleTheme) &&
    input.consoleTheme !== getStyle().consoleTheme
  ) {
    st.consoleTheme = input.consoleTheme;
    if (input.syncConsole !== true) st.syncConsole = false;
    consoleTheme.setConTheme(input.consoleTheme);
  }
  syncCon();
  save();
  return getStyle();
}

function THEME_IDS() {
  return consoleTheme.CONSOLE_THEME_IDS.map(id => ({
    id,
    name: consoleTheme.CONSOLE_THEMES[id].name
  }));
}

function FONT_LIST() {
  return style.FONT_IDS.map(id => ({ id, name: style.FONTS[id].name, sample: style.sample(id) }));
}

/** Dipasang ke lapisan kirim: tema + font diterapkan ke semua teks/caption keluar. */
function textStyler(text, opts = {}) {
  const s = getStyle(),
    store_ = style.currentStyle(),
    cat = store_.category;
  try {
    const pick = opts.gaya ? resolveGaya(opts.gaya, FRAMES) : null; // gaya per pesan
    const tpl = pick?.frame ?? store().tpl?.style ?? "unicode";
    if (tpl === "polos") return text;
    text = mentionSender(text, store_);
    // "pro": penata terstruktur untuk semua plugin (ikon kategori, label tebal, backtick perintah)
    if (tpl === "pro") return modernize(pretty(text, { category: cat }));
    if (tpl === "unicode") return modernize(frameUnicode(text, { category: cat }));
    const th = pick?.theme
      ? themeById(pick.theme) || activeTheme()
      : s.themeOnPlugins ? themeById(s.categoryThemes[cat]) || activeTheme() : null;
    return modernize(polish(
      tightenTitles(
        style.styleText(text, {
          message: s.themeOnPlugins || pick
            ? {
                style: tpl in FRAMES ? tpl : "modern",
                name: app.config?.name || "Bot",
                footer: opts.footer === true,
                dash: th?.dash
              }
            : null,
          theme: th,
          font: pick?.font || s.categoryFonts[cat] || s.font,
          tidy: s.tidyText,
          structure: app.config?.structureText !== false // pesan polos pendek → kartu terstruktur (matikan: config.structureText=false)
        })
      ),
      { standard: s.textStandard }
    ));
  } catch {
    return text;
  }
}

/* ======================= TEMPLATE ======================= */
/** {user} {name} {number} {group} {desc} {total} {admin} {date} {time} {bot} … — yang tak dikenal dibiarkan. */
function fill(text, vars = {}) {
  const now = new Date();
  const all = {
    date: now.toLocaleDateString("id-ID"),
    time: now.toLocaleTimeString("id-ID", { timeZone: "Asia/Jakarta" }) + " WIB",
    bot: app.config?.name || "bot-zapo",
    ...vars
  };
  return String(text ?? "")
    .replaceAll(/\{(\w+)\}/g, (m, k) =>
      k.toLowerCase() in all ? String(all[k.toLowerCase()] ?? "") : m
    )
    .replaceAll(/@user\b/gi, all.user ?? "@user");
}

function defTpl(action, th = activeTheme()) {
  function btn(text, id) {
    return { text, id };
  }
  const D = {
    add: {
      title: heading("Welcome", th),
      subtitle: "Member Baru di {group}",
      cardTitle: "WELCOME",
      cardStatus: "ACTIVE",
      cardMessage: "Selamat datang & semoga betah!",
      userType: "Member",
      body: `Halo {user}, selamat datang di *{group}*.\n\n${box(
        [
          ["User", "{user}"],
          ["Members", "{total} Anggota"],
          ["Group", "{group}"]
        ],
        th
      )}\n\n${quote("Patuhi tata tertib yang berlaku dan semoga betah di grup ini.", th)}`,
      buttons: [btn("Menu", ".menu"), btn("Rules", ".rules")]
    },
    remove: {
      title: heading("Goodbye", th),
      subtitle: "Pemberitahuan Keluar",
      cardTitle: "GOODBYE",
      cardStatus: "LEFT",
      cardMessage: "Sampai jumpa & terima kasih!",
      userType: "Ex-Member",
      body: `Selamat tinggal {user}, telah keluar dari *{group}*.\n\n${box(
        [
          ["User", "{user}"],
          ["Sisa Member", "{total} Anggota"]
        ],
        th
      )}\n\n${quote("Terima kasih telah menjadi bagian dari grup ini.", th)}`,
      buttons: [btn("Sayonara", "sayonara")]
    },
    promote: {
      title: heading("Promote", th),
      subtitle: "Promosi Admin di {group}",
      cardTitle: "PROMOTED",
      cardStatus: "ADMIN",
      cardMessage: "Selamat atas jabatan barunya!",
      userType: "Admin",
      body: `Selamat kepada {user}, sekarang resmi menjadi admin di grup *{group}*.\n\n${box(
        [
          ["User", "{user}"],
          ["Action By", "{admin}"],
          ["Group", "{group}"]
        ],
        th
      )}`,
      buttons: [btn("Admin Menu", ".adminmenu")]
    },
    join: {
      title: heading("Hello", th),
      subtitle: "{bot} siap di {group}",
      cardTitle: "HELLO",
      cardStatus: "ONLINE",
      cardMessage: "Terima kasih sudah memasukkan saya!",
      userType: "Bot",
      body: `Halo semuanya! Saya *{bot}*, siap membantu di *{group}*.\n\n${box(
        [
          ["Group", "{group}"],
          ["Members", "{total} Anggota"],
          ["Ditambahkan oleh", "{admin}"]
        ],
        th
      )}\n\n${quote("Jadikan saya admin agar fitur grup (kick, tagall, antilink, dll) berfungsi penuh. Ketik .menu untuk daftar fitur.", th)}`,
      buttons: [btn("Menu", ".menu"), btn("Owner", ".owner"), btn("Ping", ".ping")]
    },
    demote: {
      title: heading("Demote", th),
      subtitle: "Pencabutan Jabatan Admin",
      cardTitle: "DEMOTED",
      cardStatus: "MEMBER",
      cardMessage: "Pencabutan wewenang admin grup.",
      userType: "Member",
      body: `Pemberitahuan untuk {user}, status admin kamu telah dicabut di grup *{group}*.\n\n${box(
        [
          ["User", "{user}"],
          ["Action By", "{admin}"],
          ["Group", "{group}"]
        ],
        th
      )}`,
      buttons: [btn("Menu Utama", ".menu")]
    }
  };
  return {
    id: "default",
    name: "Bawaan (ikut tema)",
    footer: "{group} • {total} Members",
    card: true,
    image: "",
    ...D[action]
  };
}

function cleanButtons(b) {
  return (Array.isArray(b) ? b : [])
    .map(x => ({ text: str(x?.text, 40).trim(), id: str(x?.id, 120).trim() }))
    .filter(x => x.text && x.id)
    .slice(0, 5);
}

function cleanVariant(v, i) {
  return {
    id: str(v.id, 24).replaceAll(/[^\w-]/g, "") || `v${Date.now().toString(36)}${i}`,
    name: str(v.name, 40) || `Varian ${i + 1}`,
    title: str(v.title, 120),
    subtitle: str(v.subtitle, 200),
    body: str(v.body, 2500),
    footer: str(v.footer, 200),
    cardTitle: str(v.cardTitle, 30),
    cardStatus: str(v.cardStatus, 20),
    cardMessage: str(v.cardMessage, 100),
    userType: str(v.userType, 20),
    card: v.card !== false,
    image: str(v.image, 500),
    buttons: cleanButtons(v.buttons)
  };
}

function getEvent(action) {
  const e = (store().events || {})[action] || {};
  return {
    action,
    label: EVENT_ACTIONS[action],
    enabled: e.enabled !== false,
    mode: e.mode === "text" ? "text" : "cta",
    pick: e.pick === "first" ? "first" : "random",
    variants: Array.isArray(e.variants) ? e.variants : [],
    default: defTpl(action)
  };
}

function setEvent(action, input) {
  if (!(action in EVENT_ACTIONS))
    throw Object.assign(new Error("Event tidak dikenal."), { status: 400 });
  const rec = {
    enabled: input.enabled !== false,
    mode: input.mode === "text" ? "text" : "cta",
    pick: input.pick === "first" ? "first" : "random",
    variants: (Array.isArray(input.variants) ? input.variants : []).slice(0, 12).map(cleanVariant)
  };
  (store().events ||= {})[action] = rec;
  save();
  return getEvent(action);
}

function resetEvent(action) {
  if (store().events) delete store().events[action];
  save();
  return getEvent(action);
}

/** Notifikasi siap kirim untuk satu member; null bila event dimatikan di dashboard. */
function buildNotif(action, v) {
  const ev = getEvent(action);
  if (!ev.enabled) return null;
  const pool = ev.variants.length ? ev.variants : [ev.default];
  const t = {
    ...ev.default,
    ...(ev.pick === "first" ? pool[0] : pool[Math.floor(Math.random() * pool.length)])
  };
  const vars = {
    user: `@${v.userNum}`,
    number: v.userNum,
    name: v.userName || v.userNum,
    group: v.groupName,
    total: v.totalMember,
    admin: v.actorTag ?? "",
    desc: v.desc ?? ""
  };
  function f(s) {
    return fill(s, vars);
  }
  return {
    mode: ev.mode,
    title: f(t.title),
    subtitle: f(t.subtitle),
    canvasTitle: f(t.cardTitle),
    cardStatus: f(t.cardStatus),
    canvasMessage: f(t.cardMessage),
    usertype: f(t.userType),
    bodyText: f(t.body),
    footer: f(t.footer),
    card: t.card !== false,
    image: t.image ?? "",
    buttons: (t.buttons ?? []).map(b => ({
      name: "quick_reply",
      display_text: f(b.text),
      id: b.id
    }))
  };
}

function menuTpl(th = activeTheme()) {
  return `${quote("Hi {user}, {greeting}!\nSaya adalah sistem otomatis (WhatsApp Bot) yang siap membantu kamu mempermudah aktivitas dan mencari informasi melalui WhatsApp.", th)}\n\n${heading("Info", th)}\n\n${box(
    [
      ["Name", "{bot}"],
      ["Version", "v{version}"],
      ["Prefix", "[ {prefix} ]"],
      ["Runtime", "{runtime}"],
      ["Category", "{categories} Kategori"],
      ["Commands", "{commands} Fitur"]
    ],
    th
  )}\n\n${heading("User", th)}\n\n${box(
    [
      ["User", "{user}"],
      ["Limit", "{limit}"],
      ["Level", "Lv. {level}"],
      ["Status", "{status}"]
    ],
    th
  )}\n\n${heading("Note", th)}\n\n${lines(["Jangan spam, ya.", "Kendala? *{prefix}owner*"], th)}`;
}

function pick(v, map, d) {
  return v in map ? v : d;
}

const MENU_VARIANTS = {
  neoxr: "Neoxr — sapaan + info sistem, judul 乂",
  rapi: "Rapi — tanpa bingkai, baris pendek",
  ringkas: "Ringkas — judul bergaris, tanpa bingkai",
  acak: "Acak — ganti gaya tiap kali",
  kotak: "Kotak — INFO BOT / USER / CATATAN",
  pohon: "Pohon — garis bercabang",
  bintang: "Bintang — bingkai bintang",
  elegan: "Elegan — bingkai ganda",
  neon: "Neon — blok tebal & huruf mono",
  sakura: "Sakura — hiasan bunga",
  bulat: "Bulat — sudut lengkung",
  minimal: "Minimal — lega tanpa bingkai",
  kutip: "Kutip — baris bergaris samping",
  terminal: "Terminal — monospace sejajar",
  welcome: "Welcome — 〔 bagian 〕 bergaris samping",
  sirkuit: "Sirkuit — 乂 judul dengan ╭┈ ›",
  daftar: "Daftar — ━━ bagian ━━ + keterangan",
  cabang: "Cabang — pohon perintah ├─ ◇",
  nexray: "Nexray — huruf kecil-kapital",
  bingkai: "Bingkai — video + daftar di footer",
  pro: "Pro — terstruktur, ikon, backtick",
  unicode: "Unicode — bingkai, butir, judul pilihan",
  kapsul: "Kapsul — ༼ judul ༽",
  istana: "Istana — bingkai ┏ ༒",
  gelombang: "Gelombang — ﹏ bergelombang",
  panah: "Panah — ➠ ↳",
  monokrom: "Monokrom — ࿎࿎ huruf mono",
  klasik: "Klasik — ┌─「 judul 」",
  ninja: "Ninja — ᚛ judul ᚜",
  awan: "Awan — ༄ lembut",
  petir: "Petir — ⚡ tegas",
  permata: "Permata — ◆◇",
  sapaan: "Sapaan — paragraf huruf kecil-kapital",
  shizuku: "Shizuku — info & statistik berkutip + Tap Here",
  legacyhd: "Legacy HD — kartu lokasi + tombol legacy",
  teks: "Teks polos tanpa tombol",
  custom: "Kustom — pakai pengaturan lanjutan"
};

function cleanMenu(m = {}) {
  const header = m.header in MENU_HEADERS ? m.header : m.bannerStyle === "a2ui" ? "a2ui" : "image";
  return {
    variant: m.variant in MENU_VARIANTS ? m.variant : "",
    style: m.style in MENU_PRESETS ? m.style : "",
    mode: pick(m.mode, MENU_MODES, "list"),
    header,
    compose: m.compose === true, // true = header/tombol/teks dari "Rakit menu"; gaya hanya mengatur teks
    textIn: m.textIn === "footer" ? "footer" : "body",
    buttonSet: ["lengkap", "saja", "cepat", "tautan", "salin", "telepon", "halaman"].includes(
      m.buttonSet
    )
      ? m.buttonSet
      : "lengkap",
    sheet: m.sheet === true, // panel "Menu" (bottom_sheet): tombol diringkas dalam satu panel
    showBanner: m.showBanner !== false && header !== "none",
    bannerStyle: header === "a2ui" ? "a2ui" : "image",
    bannerUrl: str(m.bannerUrl, 500),
    template: str(m.template, 4000),
    listTitle: str(m.listTitle, 40) || "Lihat Kategori",
    listHeading: str(m.listHeading, 40) || "LIST MENU",
    maxButtons: Math.min(Math.max(+m.maxButtons || 6, 1), 10),
    showAllMenu: m.showAllMenu !== false,
    categoryIcon: str(m.categoryIcon, 8) || "📁",
    hiddenCategories: (Array.isArray(m.hiddenCategories) ? m.hiddenCategories : [])
      .map(String)
      .slice(0, 100),
    theme: str(m.theme, 32),
    font: str(m.font, 16) in style.FONTS ? str(m.font, 16) : "",
    listStyle: pick(m.listStyle, MENU_LISTS, "tree"),
    showBadges: m.showBadges !== false,
    docName: str(m.docName, 80) || `${app.config?.name || "Bot"} Menu.pdf`,
    locBlank: m.locBlank === true, // header lokasi/legacy tanpa gambar (kotak putih polos)
    docPages: Math.min(Math.max(Math.round(+m.docPages) || 0, 0), 9999), // 0 = tanpa jumlah halaman
    docSize: Math.min(Math.max(+m.docSize || 0, 0), 4096), // MB (0 = acak 1–9 MB)
    docThumb: m.docThumb !== false, // pratinjau gambar pada header dokumen
    locName: str(m.locName, 80),
    locAddress: str(m.locAddress, 120),
    // header "legacy": buttonsMessage asli (lokasi + tombol balasan biasa, bukan native flow / daftar). Format "Teks|perintah", maks 3 (bawaan 2)
    legacyButtons: (Array.isArray(m.legacyButtons)
      ? m.legacyButtons
      : String(m.legacyButtons || "").split(/[,;\n]/)
    )
      .map(x => String(x).trim())
      .filter(Boolean)
      .slice(0, 3),
    offerText: str(m.offerText, 60) || "Promo Premium",
    offerUrl: str(m.offerUrl, 300),
    offerCode: str(m.offerCode, 40),
    videoUrl: str(m.videoUrl, 500), // header "video": URL mp4 (kosong = pakai URL banner)
    gif: m.gif !== false, // putar sebagai GIF (loop tanpa suara)
    sub: cleanSub(m.sub), // gaya sub-daftar kategori → perintah
    layout: cleanLayout(m.layout) // layout lanjutan (core/menu-layout.js)
  };
}

function getMenu() {
  const menu = {
    // dasar: app.config.menu (src/core/config.js) lalu dashboard menimpa seluruh kunci yang tersimpan
    ...cleanMenu({ ...(app.config?.menu ?? {}), ...(store().menu || {}) }),
    defTpl: menuTpl(),
    vars: MENU_VARS,
    headers: MENU_HEADERS,
    lists: MENU_LISTS,
    subStyles: SUB_STYLES,
    presets: Object.fromEntries(
      Object.entries(MENU_PRESETS).map(([k, v]) => [
        k,
        { label: v.label, group: v.group ?? "Lainnya", desc: v.desc ?? "", menu: v.menu }
      ])
    ),
    quoteKinds: MENU_QUOTE_KINDS,
    buttonTypes: BUTTON_TYPES
  };
  if (!menu.variant) {
    // nilai lama: .menustyle / config.menuStyle ("dashboard" = kustom)
    const old = store().menuStyle || app.config?.menuStyle;
    menu.variant = old === "dashboard" ? "custom" : old in MENU_VARIANTS ? old : "rapi";
  }
  return menu;
}

function setMenu(input = {}) {
  const m = cleanMenu(input);
  if (m.theme && !listThemes().some(t => t.id === m.theme)) m.theme = "";
  store().menu = m;
  save();
  return getMenu();
}

function themeById(id) {
  return listThemes().find(t => t.id === id) || null;
}

/* ======================= PROFIL (nama/footer bot) ======================= */
function getProfileCfg() {
  const p = store().profile || {};
  return { name: str(p.name, 40), footer: str(p.footer, 200) };
}

function setProfileCfg({ name, footer }) {
  const p = { name: str(name, 40).trim(), footer: str(footer, 200).trim() };
  store().profile = p;
  applyProfile();
  save();
  return getProfileCfg();
}

function applyProfile() {
  const p = store().profile;
  // Nama/footer lama yang tersimpan di database ikut diganti ke nama baru.
  for (const k of ["name", "footer"])
    if (typeof p?.[k] === "string") p[k] = p[k].replace(/wudysoft/gi, "bot-zapo");
  if (!p || !app.config) return;
  if (p.name) app.config.name = p.name;
  if (p.footer) app.config.footer = p.footer;
  applyBrand(p); // watermark, judul, packname, footer tombol ikut nama/footer baru
}

/* ======================= SAKLAR FITUR ======================= */
function feat() {
  return (store().features ||= { categories: [], commands: [] });
}

function isDisabled(cmd) {
  const f = store().features;
  if (!f || !cmd) return false;
  return (
    (f.commands ?? []).includes(String(cmd.name).toLowerCase()) ||
    (f.categories ?? []).includes(String(cmd.category || "Main").toLowerCase())
  );
}

function setFeature(type, name, disabled) {
  const f = feat(),
    key = type === "category" ? "categories" : type === "command" ? "commands" : null;
  if (!key) throw Object.assign(new Error("type harus category/command."), { status: 400 });
  const n = String(name || "")
    .toLowerCase()
    .trim();
  if (!n) throw Object.assign(new Error("name wajib."), { status: 400 });
  const set = new Set(f[key] ?? []);
  disabled ? set.add(n) : set.delete(n);
  f[key] = [...set];
  save();
  return clone(f);
}

function featureState() {
  return clone(feat());
}

function cleanFake(f, i = 0) {
  return {
    id:
      String(f.id || `f${Date.now().toString(36)}${i}`)
        .toLowerCase()
        .replaceAll(/[^a-z0-9_-]+/g, "-")
        .slice(0, 32) || `f${i}`,
    name: str(f.name, 60),
    kind: f.kind in QUOTE_KINDS ? f.kind : "text",
    number: str(f.number, 20).replaceAll(/[^\d]/g, ""),
    text: str(f.text, 500),
    ext: fakeThumb.cleanExt(f.ext), // untuk kind "document"
    thumb: /^https?:\/\//i.test(String(f.thumb ?? "")) ? str(f.thumb, 300) : "", // URL gambar preview (kosong = bawaan)
    // ── kustomisasi penuh ──
    time: /^([01]?\d|2[0-3]):[0-5]\d$/.test(String(f.time ?? ""))
      ? String(f.time).padStart(5, "0")
      : "", // jam tampil di kutipan (kosong = sekarang)
    date: /^\d{4}-\d{2}-\d{2}$/.test(String(f.date ?? "")) ? String(f.date) : "", // tanggal tampil
    media: /^https?:\/\//i.test(String(f.media ?? "")) ? str(f.media, 300) : "", // gambar/video kutipan
    pp: /^https?:\/\//i.test(String(f.pp ?? "")) ? str(f.pp, 300) : "", // foto profil pengirim (bila didukung)
    forwarded: f.forwarded === true,
    viewOnce: f.viewOnce === true,
    enabled: f.enabled !== false
  };
}

function getQuote() {
  const q = store().quote || {};
  const fakes = Array.isArray(q.fakes) ? q.fakes.map(cleanFake) : DEFAULT_FAKES.map(cleanFake);
  return {
    mode: q.mode in QUOTE_MODES ? q.mode : "normal",
    includeNormal: q.includeNormal !== false,
    fakes,
    modes: QUOTE_MODES,
    kinds: QUOTE_KINDS,
    exts: QUOTE_EXTS,
    vars: QUOTE_VARS
  };
}

// ── Gaya respons media: normal | annotation | rich (bawaan + per perintah) ──
const RESPOND_MODES = {
  normal: "Normal (teks / media biasa)",
  annotation: "Annotation (media + chip anotasi)",
  rich: "Rich (kartu rich penuh)"
};
function getRespond() {
  const r = store().respond || {};
  const plugins = {};
  for (const [k, v] of Object.entries(r.plugins || {}))
    if (v in RESPOND_MODES && /^[a-z0-9_.-]{1,40}$/i.test(k)) plugins[k.toLowerCase()] = v;
  const mediaPlugins = {};
  for (const [k, v] of Object.entries(r.mediaPlugins || {}))
    if (v in RESPOND_MODES && /^[a-z0-9_.-]{1,40}$/i.test(k)) mediaPlugins[k.toLowerCase()] = v;
  return {
    default: r.default in RESPOND_MODES ? r.default : "rich",
    plugins,
    // tipe pengiriman MEDIA (gambar/video/audio/dokumen): normal | annotation | rich
    media: r.media in RESPOND_MODES ? r.media : "normal",
    mediaPlugins,
    modes: RESPOND_MODES
  };
}
function setRespond(input = {}) {
  const cur = getRespond();
  const plugins = {};
  const src = input.plugins ?? cur.plugins;
  for (const [k, v] of Object.entries(src || {}))
    if (v in RESPOND_MODES && /^[a-z0-9_.-]{1,40}$/i.test(k)) plugins[k.toLowerCase()] = v;
  const mediaPlugins = {};
  for (const [k, v] of Object.entries(input.mediaPlugins ?? cur.mediaPlugins))
    if (v in RESPOND_MODES && /^[a-z0-9_.-]{1,40}$/i.test(k)) mediaPlugins[k.toLowerCase()] = v;
  store().respond = {
    default: input.default in RESPOND_MODES ? input.default : cur.default,
    plugins,
    media: input.media in RESPOND_MODES ? input.media : cur.media,
    mediaPlugins
  };
  save();
  return getRespond();
}

// ── Tombol: tipe bawaan, per kategori, per perintah (list | type | legacy) + horizontal / sheet ──
const BUTTON_MODES = {
  list: "Satu daftar (single_select)",
  type: "Sesuai tipe plugin",
  legacy: "Legacy (buttonsMessage)",
  cta: "CTA (interactiveMessage)"
};
const slugOk = k => /^[a-z0-9_. -]{1,40}$/i.test(k);
function getButtons() {
  const b = store().buttons || {};
  const base = app.config?.buttons ?? {};
  const pick = (o, keepKey = slugOk) => {
    const r = {};
    for (const [k, v] of Object.entries(o || {})) if (v in BUTTON_MODES && keepKey(k)) r[k] = v;
    return r;
  };
  return {
    mode: (b.mode ?? base.mode) in BUTTON_MODES ? (b.mode ?? base.mode) : "type",
    horizontal: (b.horizontal ?? base.horizontal) !== false,
    sheet: (b.sheet ?? base.sheet) !== false,
    categories: pick(b.categories ?? base.categories),
    plugins: pick(b.plugins ?? base.plugins),
    modes: BUTTON_MODES
  };
}
/** Terapkan pengaturan web ke app.config.buttons (dibaca langsung oleh pengirim tombol). */
function applyButtons() {
  if (!app.config) return;
  const { modes: _m, ...cur } = getButtons();
  app.config.buttons = { ...(app.config.buttons ?? {}), ...cur };
}
function setButtons(input = {}) {
  const cur = getButtons();
  const clean = o => {
    const r = {};
    for (const [k, v] of Object.entries(o || {})) if (v in BUTTON_MODES && slugOk(k)) r[k] = v;
    return r;
  };
  store().buttons = {
    mode: input.mode in BUTTON_MODES ? input.mode : cur.mode,
    horizontal: input.horizontal !== undefined ? !!input.horizontal : cur.horizontal,
    sheet: input.sheet !== undefined ? !!input.sheet : cur.sheet,
    categories: clean(input.categories ?? cur.categories),
    plugins: clean(input.plugins ?? cur.plugins)
  };
  save();
  applyButtons();
  return getButtons();
}

// ── Koneksi: socket zapo-js + identitas perangkat (berlaku saat bot start / sambung ulang) ──
const SOCKET_FIELDS = {
  keepAliveMs: [5000, 120000],
  deadSocketMs: [15000, 300000],
  iqTimeoutMs: [5000, 300000],
  mediaTimeoutMs: [10000, 600000],
  ackTimeoutMs: [5000, 120000],
  maxAttempts: [1, 10],
  retryDelayMs: [100, 10000]
};
const DEVICE_BROWSERS = [
  "auto",
  "Chrome",
  "Firefox",
  "Edge",
  "Safari",
  "Opera",
  "Desktop",
  "Android"
]; // Android = payload login Android (View Once)
function getConnection() {
  const c = store().connection || {};
  const bs = app.config?.socket ?? {};
  const bd = app.config?.device ?? {};
  const socket = {};
  for (const [k, [lo, hi]] of Object.entries(SOCKET_FIELDS)) {
    const raw = c.socket?.[k] ?? bs[k];
    const n = raw === null || raw === "" || raw === undefined ? NaN : Number(raw);
    socket[k] = Number.isFinite(n) ? Math.min(hi, Math.max(lo, Math.round(n))) : null; // null = bawaan zapo-js
  }
  socket.markOnline = (c.socket?.markOnline ?? bs.markOnline) === true;
  const browser = c.device?.browser ?? bd.browser;
  return {
    socket,
    device: {
      browser: DEVICE_BROWSERS.includes(browser) ? browser : "auto",
      osName: String(c.device?.osName ?? bd.osName ?? "Windows").slice(0, 30),
      osVersion: String(c.device?.osVersion ?? bd.osVersion ?? "10").slice(0, 20)
    },
    limits: SOCKET_FIELDS,
    browsers: DEVICE_BROWSERS
  };
}
function applyConnection() {
  if (!app.config) return;
  const { socket, device } = getConnection();
  app.config.socket = { ...(app.config.socket ?? {}), ...socket };
  app.config.device = { ...(app.config.device ?? {}), ...device };
}
function setConnection(input = {}) {
  const cur = getConnection();
  store().connection = {
    socket: { ...cur.socket, ...(input.socket ?? {}) },
    device: { ...cur.device, ...(input.device ?? {}) }
  };
  save();
  const r = getConnection();
  store().connection = { socket: r.socket, device: r.device };
  save();
  applyConnection();
  return getConnection();
}

function setQuote(input = {}) {
  const fakes = (Array.isArray(input.fakes) ? input.fakes : getQuote().fakes)
    .slice(0, 30)
    .map(cleanFake);
  const ids = new Set();
  for (const f of fakes) {
    while (ids.has(f.id)) f.id += "x";
    ids.add(f.id);
  }
  store().quote = {
    mode: input.mode in QUOTE_MODES ? input.mode : "normal",
    includeNormal: input.includeNormal !== false,
    fakes
  };
  save();
  warmFakeThumbs();
  return getQuote();
}

/** Siapkan thumbnail (bawaan + URL kustom preset). Dipanggil saat start dan setelah preset disimpan. */
function warmFakeThumbs() {
  fakeThumb.warmThumbs().catch(() => {});
  for (const f of getQuote().fakes)
    for (const url of [f.thumb, f.media]) if (url) fakeThumb.warmThumbUrl(url).catch(() => {});
}

function origText(m) {
  const x = m?.message ?? {};
  return (
    x.conversation ||
    x.extendedTextMessage?.text ||
    x.imageMessage?.caption ||
    x.videoMessage?.caption ||
    x.documentMessage?.caption ||
    ""
  );
}

function rid() {
  return (
    "3EB0" +
    Math.random().toString(16).slice(2, 14).toUpperCase() +
    Date.now().toString(16).toUpperCase().slice(-6)
  );
}

/** Bangun pesan kutipan palsu dari preset `f`, berdasarkan pesan asli `orig` di chat `jid`. */
function buildFakeQuote(f, orig, jid) {
  const senderJid = orig?.key?.participant || orig?.key?.remoteJid || jid;
  const botNum = String(app.runtime?.sock?.user?.id || app.config?.pairing?.number || "")
    .split(":")[0]
    .split("@")[0]
    .replaceAll(/\D/g, "");
  const num = f.number || botNum || String(senderJid).split("@")[0];
  const vars = {
    name: orig?.pushName || String(senderJid).split("@")[0],
    number: String(senderJid).split("@")[0],
    text: origText(orig).slice(0, 200),
    command: (origText(orig).trim().split(/\s+/)[0] ?? "").replace(/^[^\w]+/, "")
  };
  const name = fill(f.name, vars) || "bot-zapo",
    text = fill(f.text, vars);
  const pj = `${num}@s.whatsapp.net`;
  let message;
  if (f.kind === "contact")
    message = {
      contactMessage: {
        displayName: name,
        vcard: `BEGIN:VCARD\nVERSION:3.0\nN:;${name};;;\nFN:${name}\nitem1.TEL;waid=${num}:+${num}\nitem1.X-ABLabel:Mobile\nEND:VCARD`
      }
    };
  else if (f.kind === "location")
    message = {
      locationMessage: { degreesLatitude: -6.2, degreesLongitude: 106.816666, name, address: text }
    };
  else if (f.kind === "order")
    message = {
      orderMessage: {
        itemCount: 1,
        status: 1,
        surface: 1,
        message: text || name,
        orderTitle: name,
        sellerJid: pj,
        thumbnail: Buffer.alloc(0)
      }
    };
  else if (f.kind === "document") {
    const ext = fakeThumb.cleanExt(f.ext);
    const fileName = name.toLowerCase().endsWith(`.${ext}`) ? name : `${name}.${ext}`;
    message = {
      documentMessage: {
        title: fileName,
        fileName,
        mimetype: fakeThumb.mimeForExt(ext),
        ...(fakeThumb.EXT_INFO[ext].pages ? { pageCount: 12 } : {}),
        fileLength: "2457600",
        ...(text ? { caption: text } : {}),
        jpegThumbnail: fakeThumb.thumbFor(ext, f.thumb)
      }
    };
  } else if (f.kind === "image")
    message = {
      imageMessage: {
        mimetype: "image/jpeg",
        caption: text || name,
        height: 720,
        width: 720,
        fileLength: "245760",
        jpegThumbnail: f.thumb ? fakeThumb.thumbFor("pdf", f.thumb) : fakeThumb.botThumb("pdf")
      }
    };
  else if (f.kind === "video")
    message = {
      videoMessage: {
        mimetype: "video/mp4",
        caption: text || name,
        height: 720,
        width: 1280,
        seconds: 12,
        fileLength: "1258291",
        jpegThumbnail:
          f.media || f.thumb
            ? fakeThumb.thumbFor("mp4", f.media || f.thumb)
            : fakeThumb.botThumb("mp4")
      }
    };
  else message = { conversation: text || name };
  if (f.kind === "order") delete message.orderMessage.thumbnail;
  // gambar/video: pakai URL media kustom sebagai pratinjau bila ada
  const mediaUrl = f.media || f.thumb;
  if (mediaUrl && (f.kind === "image" || f.kind === "video")) {
    const key = f.kind === "image" ? "imageMessage" : "videoMessage";
    if (message[key])
      message[key].jpegThumbnail = fakeThumb.thumbFor(f.kind === "image" ? "png" : "mp4", mediaUrl);
  }
  // diteruskan (forwarded) → contextInfo
  if (f.forwarded) {
    const k = Object.keys(message)[0];
    if (k) message[k] = { ...message[k], contextInfo: { forwardingScore: 999, isForwarded: true } };
  }
  const fakeTs = quoteTimestamp(f);
  const wrapped = f.viewOnce ? { viewOnceMessageV2: { message } } : message;
  return {
    key: {
      remoteJid: jid,
      fromMe: false,
      id: rid(),
      // juga di chat pribadi, supaya kutipan palsu tidak tampil atas nama pengguna
      participant: pj
    },
    message: wrapped,
    pushName: name,
    ...(fakeTs ? { messageTimestamp: fakeTs } : {}),
    __fake: true
  };
}

/** Jam + tanggal kustom dari pengaturan fake quote → detik (epoch). Kosong = ikut waktu asli. */
function quoteTimestamp(f) {
  try {
    if (!f?.date && !f?.time) return 0;
    const base = f.date ? new Date(`${f.date}T00:00:00`) : new Date();
    if (Number.isNaN(base.getTime())) return 0;
    const [h, m] = String(f.time || "00:00")
      .split(":")
      .map(Number);
    base.setHours(h || 0, m || 0, 0, 0);
    return Math.floor(base.getTime() / 1000);
  } catch {
    return 0;
  }
}

/** Dipanggil oleh lapisan kirim: ganti `quoted` sesuai mode. Mengembalikan quoted asli bila tidak perlu diganti. */
function resolveQuote(quoted, jid) {
  try {
    if (!quoted || typeof quoted !== "object" || quoted.__fake || !quoted.key || quoted.key.fromMe)
      return quoted;
    if (quoted.key.remoteJid && quoted.key.remoteJid !== jid) return quoted; // forward/kutip lintas chat: biarkan
    const q = getQuote();
    if (q.mode === "normal" || /^(game|rpg)$/i.test(style.currentStyle().category ?? ""))
      return quoted;
    const pool = q.fakes.filter(f => f.enabled);
    if (!pool.length) return quoted;
    if (q.mode === "random") {
      const n = pool.length + (q.includeNormal ? 1 : 0),
        i = Math.floor(Math.random() * n);
      if (i >= pool.length) return quoted;
      return buildFakeQuote(pool[i], quoted, jid);
    }
    return buildFakeQuote(pool[Math.floor(Math.random() * pool.length)], quoted, jid);
  } catch {
    return quoted;
  }
}

function bad(m) {
  return Object.assign(new Error(m), { status: 400 });
}

/**
 * Simpan pengaturan reaksi / loading dari dashboard. Hanya SELISIH terhadap bawaan + app.config.react yang disimpan,
 * jadi mengubah src/core/config.js tetap berlaku untuk nilai yang belum diubah di dashboard.
 * { mode: "react"|"edit"|"off", enabled, auto, wait…download: emoji, loading: {...} } atau { reset: true }.
 */
function setReactions(input = {}) {
  if (input.reset === true) {
    delete store().reactions;
    save();
    return getReactions();
  }
  const next = { ...getReactions() };
  if (input.mode !== undefined) {
    if (!REACTION_MODES.includes(input.mode))
      throw bad(`Mode harus: ${REACTION_MODES.join(" / ")}.`);
    next.mode = input.mode;
  } else if (typeof input.enabled === "boolean")
    next.mode = input.enabled ? (next.mode === "off" ? "react" : next.mode) : "off";
  next.enabled = next.mode !== "off";
  if (typeof input.auto === "boolean") next.auto = input.auto;
  for (const k of REACTION_KEYS) {
    if (input[k] === undefined) continue;
    const v = String(input[k]).trim();
    if (!isEmoji(v)) throw bad(`Emoji "${k}" tidak valid — isi satu emoji saja.`);
    next[k] = v;
  }
  if (input.loading && typeof input.loading === "object") {
    const L = { ...next.loading },
      i = input.loading;
    for (const k of ["text", "template"])
      if (i[k] !== undefined) L[k] = String(i[k]).slice(0, k === "text" ? 60 : 300);
    if (i.style !== undefined) {
      if (!BAR_STYLE_IDS.includes(i.style)) throw bad("Gaya bar tidak dikenal.");
      L.style = i.style;
    }
    for (const k of ["fill", "empty"])
      if (i[k] !== undefined) L[k] = [...String(i[k]).trim()].slice(0, 1).join("");
    for (const [k, [lo, hi]] of Object.entries(LOADING_NUM))
      if (i[k] !== undefined) {
        const n = Number(i[k]);
        if (!Number.isFinite(n)) throw bad(`"${k}" harus angka.`);
        L[k] = Math.max(lo, Math.min(hi, Math.round(n)));
      }
    if (i.kind !== undefined) {
      if (!["text", "sticker", "plain"].includes(i.kind))
        throw bad('"kind" harus text / sticker / plain.');
      L.kind = i.kind;
    }
    if (i.sticker !== undefined) L.sticker = String(i.sticker).trim().slice(0, 300);
    if (i.deleteAfter !== undefined) {
      const n = Number(i.deleteAfter);
      if (!Number.isFinite(n) || n < 0) throw bad('"deleteAfter" harus angka ≥ 0.');
      L.deleteAfter = Math.min(600000, Math.round(n));
    }
    if (i.finish !== undefined) {
      function ok(v) {
        return ["delete", "edit", "keep"].includes(v);
      }
      const f = i.finish;
      if (typeof f === "string" ? !ok(f) : !f || !Object.values(f).every(ok))
        throw bad('"finish" harus delete / edit / keep.');
      L.finish = f;
    }
    for (const g of ["texts", "done"])
      if (i[g] && typeof i[g] === "object")
        L[g] = {
          ...L[g],
          ...Object.fromEntries(
            Object.entries(i[g])
              .filter(([k]) =>
                (g === "texts"
                  ? ["search", "think", "download"]
                  : ["success", "error", "warn", "info", "deny"]
                ).includes(k)
              )
              .map(([k, v]) => [k, String(v).slice(0, 60)])
          )
        };
    next.loading = L;
  }
  // simpan hanya selisih terhadap dasar (bawaan + config)
  const base = reactBase(),
    diff = {};
  for (const k of ["mode", "enabled", "auto", ...REACTION_KEYS])
    if (next[k] !== base[k]) diff[k] = next[k];
  const ld = {};
  for (const [k, v] of Object.entries(next.loading))
    if (JSON.stringify(v) !== JSON.stringify(base.loading[k])) ld[k] = v;
  if (Object.keys(ld).length) diff.loading = ld;
  if (Object.keys(diff).length) store().reactions = diff;
  else delete store().reactions;
  save();
  return getReactions();
}

/* ======================= MEREK DI PESAN ======================= */
/** { footer, title, forwarded } (boolean) atau { reset: true }. */
function setBrandOpts(input = {}) {
  if (input.reset === true) {
    delete store().brandOpts;
    save();
    return brandSettings();
  }
  const next = { ...brandSettings() };
  for (const k of Object.keys(BRAND_DEFAULTS))
    if (typeof input[k] === "boolean") next[k] = input[k];
  store().brandOpts = next;
  save();
  return next;
}

export {
  store,
  save,
  BUILTIN_THEMES,
  listThemes,
  activeThemeId,
  activeTheme,
  upsertTheme,
  deleteTheme,
  CONSOLE_PAIR,
  consolePairOf,
  syncConsoleOn,
  syncCon,
  setActiveTheme,
  spaced,
  title,
  heading,
  box,
  lines,
  quote,
  getStyle,
  setStyle,
  THEME_IDS,
  FONT_LIST,
  textStyler,
  fill,
  EVENT_ACTIONS,
  defTpl,
  getEvent,
  setEvent,
  resetEvent,
  buildNotif,
  MENU_VARS,
  menuTpl,
  MENU_MODES,
  MENU_HEADERS,
  SUB_STYLES,
  MENU_LISTS,
  cleanMenu,
  getMenu,
  setMenu,
  themeById,
  normalizeTheme,
  getProfileCfg,
  setProfileCfg,
  applyProfile,
  isDisabled,
  setFeature,
  featureState,
  QUOTE_MODES,
  QUOTE_KINDS,
  QUOTE_EXTS,
  QUOTE_VARS,
  getQuote,
  setQuote,
  getRespond,
  getConnection,
  setConnection,
  applyConnection,
  getButtons,
  setButtons,
  applyButtons,
  BUTTON_MODES,
  setRespond,
  RESPOND_MODES,
  warmFakeThumbs,
  buildFakeQuote,
  quoteTimestamp,
  resolveQuote,
  setReactions,
  setBrandOpts,
  MENU_PRESETS,
  MENU_QUOTE_KINDS,
  BUTTON_TYPES,
  getReactions,
  REACTION_KEYS,
  REACTION_DEFAULTS,
  LOADING_DEFAULTS,
  BAR_STYLE_IDS,
  brandSettings as getBrandOpts,
  BRAND_DEFAULTS
};

export { MENU_VARIANTS };
