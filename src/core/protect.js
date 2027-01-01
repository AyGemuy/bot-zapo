// Satu tempat untuk semua proteksi/anti grup: anti link, anti view once, anti toxic, anti bot,
// anti stiker/video/audio/gambar, anti NSFW, anti tagall, anti tagstory, anti virtex.
// Diatur dari `.setgroup` (per grup) dan `.setbot proteksi` (bawaan semua grup) — tidak ada plugin
// terpisah, jadi `.protect` hanya nama lain dari `.setgroup`.
// Nilai per grup: app.db.group[chatId][key]. Bawaan global: app.config.protect[key].

import { app } from "@/core/state.js";

/** Setelan bawaan; grup yang belum pernah mengatur memakai nilai ini. */
const DEFAULTS = {
  antilink: false, // hapus pesan berisi link (jenis + daftar diatur modul antilink)
  antiviewonce: false, // buka & teruskan media sekali lihat
  antitoxic: false, // hapus kata kasar
  antibot: false, // keluarkan bot lain yang masuk
  antisticker: false, // hapus stiker
  antivideo: false, // hapus video
  antiaudio: false, // hapus voice note / audio
  antiimage: false, // hapus foto / gambar
  antinsfw: false, // hapus konten 18+
  antitagall: false, // hapus pesan yang menandai banyak member sekaligus
  tagallMax: 5, // jumlah tag minimum yang dianggap tagall
  tagallRatio: 0.5, // atau menandai ≥ separuh member (grup ≥ 8 orang)
  antitagstory: false, // hapus status grup (groupStatusMentionMessage / tagstory)
  antivirtex: false, // hapus pesan berisi karakter aneh (virtex)
  antivirtexLevel: "ketat" // "ketat" = skrip asing ≥ 3 huruf, "longgar" = hanya pengulangan/penanda ekstrem
};

/** Daftar semua proteksi yang bisa dinyalakan/dimatikan — dipakai `.setgroup` dan `.setbot`. */
const ANTI = [
  {
    key: "antilink",
    name: "Anti Link",
    desc: "Hapus pesan berisi link; jenis dan daftar tambahan diatur lewat .setgroup antilink",
    aliases: ["antilinkgc", "linkprotect", "link"]
  },
  {
    key: "antiviewonce",
    name: "Anti View Once",
    desc: "Buka dan teruskan media sekali lihat (foto/video/audio)",
    aliases: ["antivo", "vo", "antisekalilihat", "viewonce"]
  },
  {
    key: "antitoxic",
    name: "Anti Toxic",
    desc: "Hapus pesan berisi kata kasar atau kotor",
    aliases: ["toxic", "antibadword", "badword", "antikasik"]
  },
  {
    key: "antibot",
    name: "Anti Bot",
    desc: "Keluarkan bot WhatsApp lain yang masuk ke grup",
    aliases: ["nobot", "botprotect", "antibotgc", "blockbot"]
  },
  {
    key: "antisticker",
    name: "Anti Sticker",
    desc: "Hapus stiker yang dikirim peserta",
    aliases: ["antistik", "nosticker", "sticker"]
  },
  {
    key: "antivideo",
    name: "Anti Video",
    desc: "Hapus video yang dikirim peserta",
    aliases: ["antivid", "novideo", "video"]
  },
  {
    key: "antiaudio",
    name: "Anti Audio",
    desc: "Hapus voice note dan audio yang dikirim peserta",
    aliases: ["antivn", "noaudio", "audio", "vn"]
  },
  {
    key: "antiimage",
    name: "Anti Image",
    desc: "Hapus foto dan gambar yang dikirim peserta",
    aliases: ["antigambar", "antifoto", "noimage", "image", "foto", "gambar"]
  },
  {
    key: "antinsfw",
    name: "Anti NSFW",
    desc: "Hapus stiker/foto/video 18+",
    aliases: ["nsfwprotect", "autonsfw", "antinsfwgc"]
  },
  {
    key: "antitagall",
    name: "Anti Tagall",
    desc: "Hapus pesan yang menandai banyak member (@all, 5+ tag, atau separuh grup)",
    aliases: ["tagall", "antitag", "notagall"]
  },
  {
    key: "antitagstory",
    name: "Anti Tagstory",
    desc: "Hapus status grup (groupStatusMentionMessage) yang menandai member",
    aliases: ["tagstory", "antistatus", "antistatusgrup"]
  },
  {
    key: "antivirtex",
    name: "Anti Virtex",
    desc: "Hapus karakter aneh / skrip asing (৭৭৭৭৭৭৭৭, ๒๒๒๒๒๒๒๒, penanda bertumpuk)",
    aliases: ["virtex", "antikarakter", "antianehteks"]
  }
];

const ANTI_BY_KEY = Object.fromEntries(ANTI.map(a => [a.key, a]));

/** Cari proteksi dari nama atau alias (mis. "tagall" → antitagall). */
function findAnti(query = "") {
  const q = String(query || "")
    .toLowerCase()
    .trim();
  if (!q) return null;
  if (ANTI_BY_KEY[q]) return ANTI_BY_KEY[q];
  return ANTI.find(a => a.aliases?.includes(q)) || null;
}

const ACTIONS = { hapus: "hapus", delete: "hapus", peringatan: "peringatan", warn: "peringatan" };

/** Skrip yang jarang dipakai di chat Indonesia — sumber utama pesan virtex. */
const SKRIP_ASING = [
  [0x0980, 0x09ff, "Bengali"],
  [0x0e00, 0x0e7f, "Thai"],
  [0x0e80, 0x0eff, "Lao"],
  [0x1000, 0x109f, "Myanmar"],
  [0x1780, 0x17ff, "Khmer"],
  [0x0f00, 0x0fff, "Tibet"],
  [0x0d80, 0x0dff, "Sinhala"],
  [0x0b80, 0x0bff, "Tamil"],
  [0x0c00, 0x0c7f, "Telugu"],
  [0x0c80, 0x0cff, "Kannada"],
  [0x0d00, 0x0d7f, "Malayalam"],
  [0x0a80, 0x0aff, "Gujarati"],
  [0x0a00, 0x0a7f, "Gurmukhi"],
  [0x0b00, 0x0b7f, "Oriya"],
  [0x1200, 0x137f, "Ethiopia"],
  [0x1800, 0x18af, "Mongolia"],
  [0x13a0, 0x13ff, "Cherokee"],
  [0x0700, 0x074f, "Suriah"],
  [0x0780, 0x07bf, "Thaana"]
];
const PENANDA = [
  [0x0300, 0x036f], // combining diacritical marks
  [0x1ab0, 0x1aff],
  [0x1dc0, 0x1dff],
  [0x20d0, 0x20ff],
  [0xfe20, 0xfe2f],
  [0x0e31, 0x0e3a], // penanda Thai
  [0x0e47, 0x0e4e]
];
const TAK_TERLIHAT = [
  [0x200b, 0x200f], // zero width & arah teks
  [0x202a, 0x202e],
  [0x2060, 0x2064],
  [0xe0000, 0xe007f] // tag characters (dipakai trik "virtex" tersembunyi)
];

const inRange = (cp, list) => list.some(([a, b]) => cp >= a && cp <= b);
const namaSkrip = cp => SKRIP_ASING.find(([a, b]) => cp >= a && cp <= b)?.[2] || null;

const grup = chat => {
  app.db.group ||= {};
  return (app.db.group[chat] ||= {});
};

/**
 * Setelan proteksi yang berlaku untuk sebuah grup.
 * Urutan: nilai grup → bawaan global (app.config.protect / kunci lama app.config) → DEFAULTS.
 * @param {object} [groupData] app.db.group[chatId]
 * @param {object} [config] app.config
 */
function settings(groupData, config) {
  const g = groupData ?? {};
  const gb = { ...(config?.protect ?? {}), ...(app.db?.bot?.protect ?? {}) };
  const ambil = key =>
    typeof g[key] === "boolean"
      ? g[key]
      : typeof gb[key] === "boolean"
        ? gb[key]
        : typeof config?.[key] === "boolean"
          ? config[key]
          : Boolean(DEFAULTS[key]);
  const sumber = key =>
    typeof g[key] === "boolean"
      ? "grup"
      : typeof gb[key] === "boolean" || typeof config?.[key] === "boolean"
        ? "global"
        : "bawaan";
  const angka = (key, min, max) => {
    const v = Number(g[key] ?? gb[key] ?? DEFAULTS[key]);
    return Number.isFinite(v) ? Math.max(min, Math.min(max, v)) : DEFAULTS[key];
  };
  const out = {};
  for (const a of ANTI) out[a.key] = ambil(a.key);
  out.tagallMax = angka("tagallMax", 2, 100);
  out.tagallRatio = angka("tagallRatio", 0.1, 1);
  out.antivirtexLevel =
    (g.antivirtexLevel ?? gb.antivirtexLevel) === "longgar" ? "longgar" : "ketat";
  out.sumber = Object.fromEntries(ANTI.map(a => [a.key, sumber(a.key)]));
  return out;
}

/** Bawaan global yang berlaku untuk semua grup (app.config.protect). */
function globals(config) {
  const gb = { ...(config?.protect ?? {}), ...(app.db?.bot?.protect ?? {}) };
  const out = {};
  for (const a of ANTI) out[a.key] = typeof gb[a.key] === "boolean" ? gb[a.key] : null; // null = belum diatur
  out.tagallMax = Number(gb.tagallMax) > 0 ? Number(gb.tagallMax) : null;
  out.tagallRatio = Number(gb.tagallRatio) > 0 ? Number(gb.tagallRatio) : null;
  out.antivirtexLevel =
    gb.antivirtexLevel === "longgar" || gb.antivirtexLevel === "ketat" ? gb.antivirtexLevel : null;
  return out;
}

/** Ubah bawaan global (app.db.bot.protect); pemanggil menyimpan dengan db.write(app.db). */
function setGlobal(config, patch = {}) {
  app.db.bot ||= {};
  app.db.bot.protect ||= {};
  const store = app.db.bot.protect;
  if (config) {
    config.protect ||= {};
    Object.assign(config.protect, patch);
  }
  for (const a of ANTI) if (typeof patch[a.key] === "boolean") store[a.key] = patch[a.key];
  if (patch.tagallMax != null)
    store.tagallMax = Math.max(2, Math.min(100, Number(patch.tagallMax) || DEFAULTS.tagallMax));
  if (patch.tagallRatio != null)
    store.tagallRatio = Math.max(
      0.1,
      Math.min(1, Number(patch.tagallRatio) || DEFAULTS.tagallRatio)
    );
  if (patch.antivirtexLevel)
    store.antivirtexLevel = patch.antivirtexLevel === "longgar" ? "longgar" : "ketat";
  return store;
}

/** Hapus bawaan global sebuah proteksi (grup kembali memakai nilai bawaan kode). */
function clearGlobal(config, key) {
  delete app.db?.bot?.protect?.[key];
  if (config?.protect) delete config.protect[key];
}

/** Ubah setelan satu grup (tanpa menulis db; pemanggil yang menyimpan). */
function set(chat, patch = {}) {
  const g = grup(chat);
  for (const a of ANTI) if (typeof patch[a.key] === "boolean") g[a.key] = patch[a.key];
  if (typeof patch.antitagall === "boolean") g.antitagall = patch.antitagall;
  if (patch.tagallMax != null)
    g.tagallMax = Math.max(2, Math.min(100, Number(patch.tagallMax) || DEFAULTS.tagallMax));
  if (patch.tagallRatio != null)
    g.tagallRatio = Math.max(0.1, Math.min(1, Number(patch.tagallRatio) || DEFAULTS.tagallRatio));
  if (typeof patch.antitagstory === "boolean") g.antitagstory = patch.antitagstory;
  if (typeof patch.antivirtex === "boolean") g.antivirtex = patch.antivirtex;
  if (patch.antivirtexLevel)
    g.antivirtexLevel = patch.antivirtexLevel === "longgar" ? "longgar" : "ketat";
  return settings(g);
}

/**
 * Periksa karakter aneh (virtex): skrip asing, pengulangan ekstrem, penanda bertumpuk,
 * karakter tak terlihat, dan area private use.
 * @param {string} text isi pesan
 * @param {{level?: "ketat"|"longgar"}} [o]
 * @returns {{hit: boolean, skor: number, alasan: string[], contoh: string}}
 */
function virtex(text, { level = "ketat" } = {}) {
  const s = String(text ?? "");
  if (!s.trim()) return { hit: false, skor: 0, alasan: [], contoh: "" };
  const chars = [...s];
  let asing = 0;
  let penanda = 0;
  let tersembunyi = 0;
  let pua = 0;
  let huruf = 0;
  let deretMaks = 1;
  let deret = 1;
  let sebelum = "";
  const namaAsing = new Set();
  const contoh = [];
  for (const ch of chars) {
    const cp = ch.codePointAt(0);
    if (/\p{L}/u.test(ch)) huruf++;
    if (inRange(cp, SKRIP_ASING)) {
      asing++;
      const n = namaSkrip(cp);
      if (n) namaAsing.add(n);
      if (contoh.length < 12) contoh.push(ch);
    }
    if (inRange(cp, PENANDA)) penanda++;
    if (inRange(cp, TAK_TERLIHAT)) tersembunyi++;
    if (cp >= 0xe000 && cp <= 0xf8ff) pua++;
    if (ch === sebelum) {
      deret++;
      if (deret > deretMaks) deretMaks = deret;
    } else {
      deret = 1;
      sebelum = ch;
    }
  }
  const alasan = [];
  const batasAsing = level === "longgar" ? 8 : 3;
  if (asing >= batasAsing)
    alasan.push(`${asing} huruf skrip ${[...namaAsing].join("/") || "asing"}`);
  if (deretMaks >= (level === "longgar" ? 12 : 5))
    alasan.push(`karakter sama diulang ${deretMaks}×`);
  if (huruf >= 4 && penanda / huruf > (level === "longgar" ? 0.9 : 0.5))
    alasan.push(`${penanda} penanda bertumpuk`);
  if (tersembunyi >= 2) alasan.push(`${tersembunyi} karakter tak terlihat`);
  if (pua >= 1) alasan.push("karakter area privat");
  const skor = asing * 2 + penanda + tersembunyi * 2 + pua * 3 + (deretMaks >= 5 ? deretMaks : 0);
  return { hit: alasan.length > 0, skor, alasan, contoh: contoh.join("") };
}

/**
 * Periksa tagall: menandai banyak member sekaligus.
 * @param {{text?: string, mentioned?: string[], participants?: unknown[], isAdmin?: boolean}} o
 */
function tagall({ text = "", mentioned = [], participants = [], isAdmin = false } = {}) {
  if (isAdmin) return { hit: false, jumlah: 0, alasan: "" };
  const s = String(text ?? "");
  const jumlah = Array.isArray(mentioned) ? mentioned.length : 0;
  const total = Array.isArray(participants) ? participants.length : 0;
  const cfg = { max: DEFAULTS.tagallMax, ratio: DEFAULTS.tagallRatio };
  const kata = /@(everyone|all|semua|grup|group|here|admin|member)\b/i.exec(s);
  if (kata) return { hit: true, jumlah, alasan: `menandai "${kata[0]}"` };
  if (jumlah >= cfg.max)
    return { hit: true, jumlah, alasan: `menandai ${jumlah} member sekaligus` };
  if (total >= 8 && jumlah >= Math.ceil(total * cfg.ratio))
    return { hit: true, jumlah, alasan: `menandai ${jumlah} dari ${total} member` };
  return { hit: false, jumlah, alasan: "" };
}

/** Tagall dengan setelan grup (ambang bisa diubah admin). */
function tagallOf(o = {}, cfg = DEFAULTS) {
  const isAdmin = Boolean(o.isAdmin);
  if (isAdmin) return { hit: false, jumlah: 0, alasan: "" };
  const s = String(o.text ?? "");
  const jumlah = Array.isArray(o.mentioned) ? o.mentioned.length : 0;
  const total = Array.isArray(o.participants) ? o.participants.length : 0;
  const kata = /@(everyone|all|semua|grup|group|here|admin|member)\b/i.exec(s);
  if (kata) return { hit: true, jumlah, alasan: `menandai "${kata[0]}"` };
  if (jumlah >= (cfg.tagallMax ?? DEFAULTS.tagallMax))
    return { hit: true, jumlah, alasan: `menandai ${jumlah} member sekaligus` };
  if (total >= 8 && jumlah >= Math.ceil(total * (cfg.tagallRatio ?? DEFAULTS.tagallRatio)))
    return { hit: true, jumlah, alasan: `menandai ${jumlah} dari ${total} member` };
  return { hit: false, jumlah, alasan: "" };
}

/** Buka pembungkus pesan (ephemeral, view once, device sent, edited) sampai isi aslinya. */
function unwrap(message) {
  let m = message ?? {};
  for (let i = 0; i < 6; i++) {
    const next =
      m.ephemeralMessage?.message ||
      m.viewOnceMessage?.message ||
      m.viewOnceMessageV2?.message ||
      m.viewOnceMessageV2Extension?.message ||
      m.documentWithCaptionMessage?.message ||
      m.deviceSentMessage?.message ||
      m.editedMessage?.message ||
      m.protocolMessage?.editedMessage ||
      null;
    if (!next) break;
    m = next;
  }
  return m;
}

/**
 * Periksa status grup (tagstory): pesan tipe groupStatusMentionMessage / statusMentionMessage.
 * @param {unknown} message pesan mentah (msg.message)
 */
function tagstory(message) {
  const m = unwrap(message);
  const ada =
    m.groupStatusMentionMessage ||
    m.statusMentionMessage ||
    m.groupStatusMentionMessageV2 ||
    m.statusMentionMessageV2 ||
    null;
  if (!ada) return { hit: false };
  const jenis = m.groupStatusMentionMessage
    ? "groupStatusMentionMessage"
    : m.statusMentionMessage
      ? "statusMentionMessage"
      : "status mention";
  return { hit: true, jenis };
}

export {
  DEFAULTS,
  ANTI,
  findAnti,
  settings,
  globals,
  setGlobal,
  clearGlobal,
  set,
  virtex,
  tagall,
  tagallOf,
  tagstory,
  unwrap
};
