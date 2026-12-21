// Anti Link per grup: JENIS link yang diblokir (`antilinkTypes`, bawaan ["wa"]) — spesifik (grup WA, Telegram, …)
// atau "all" (semua link) — ditambah daftar buatan admin (`antilinkList`): domain, alamat, atau kata kunci
// (cocok sebagian, tanpa huruf besar/kecil).
import { app } from "@/core/state.js";

import { autobind } from "@/helper/autobind.js";
const WA_LINK =
  /(https?:\/\/)?(chat\.whatsapp\.com\/[0-9A-Za-z]{20,24}|whatsapp\.com\/channel\/[0-9A-Za-z]{20,24})/i;
// semua jenis link: URL berprotokol/www, atau domain dengan TLD umum (agar "file.js" / "a.b" tidak ikut terjaring)
const ANY_LINK =
  /(?:https?:\/\/|www\.)[^\s]+|\b(?:[a-z0-9-]+\.)+(?:com|net|org|id|io|me|co|xyz|info|link|gg|app|dev|site|online|tv|ly|to|cc|ru|in|us|uk|biz|top|club|shop|store|live|tk|ml|ga|cf|gq|my\.id|web\.id)\b(?:\/[^\s]*)?/i;

/** Jenis link yang bisa dipilih. `all` = semua link apa pun. */
const TYPES = {
  wa: { label: "Grup & channel WhatsApp", re: WA_LINK },
  tele: { label: "Telegram", re: /(?:t\.me|telegram\.(?:me|dog|org))\/[^\s]+/i },
  discord: { label: "Discord", re: /(?:discord\.gg|discord(?:app)?\.com\/invite)\/[^\s]+/i },
  tiktok: { label: "TikTok", re: /(?:[a-z]+\.)?tiktok\.com\/[^\s]*/i },
  instagram: { label: "Instagram", re: /(?:instagram\.com|instagr\.am)\/[^\s]*/i },
  youtube: { label: "YouTube", re: /(?:youtube\.com|youtu\.be)\/[^\s]*/i },
  facebook: { label: "Facebook", re: /(?:facebook\.com|fb\.com|fb\.watch)\/[^\s]*/i },
  twitter: { label: "X / Twitter", re: /(?:twitter\.com|x\.com)\/[^\s]*/i },
  all: { label: "SEMUA link", re: ANY_LINK }
};
const DEFAULT_TYPES = ["wa"];
const MAX_ENTRIES = 200;

/** "HTTPS://Contoh.com/Path/ " → "contoh.com/path"; kosong bila tidak valid. */
const normalize = v =>
  String(v ?? "")
    .trim()
    .toLowerCase()
    .replace(/^[<(["']+|[>)\]"',.;]+$/g, "")
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\/+$/, "")
    .slice(0, 200);

const row = chat => {
  app.db.group ||= {};
  return (app.db.group[chat] ||= {});
};
const listOf = g => (Array.isArray(g?.antilinkList) ? g.antilinkList : []);

/** antilink: kumpulan fungsi modul ini dibungkus kelas (instance tunggal; fungsi bernama diekspor sebagai alias). */
class AntilinkService {
  constructor() {
    autobind(this, ["parse", "set", "add", "del", "setTypes", "match"]);
  }

  /** String/array (satu entri per baris, atau dipisah koma/spasi) → daftar unik ternormalisasi. */
  parse(input) {
    const raw = Array.isArray(input) ? input : String(input ?? "").split(/[\n,]+/);
    const out = [];
    for (const r of raw.flatMap(x => String(x).split(/\s+/))) {
      const n = normalize(r);
      if (n && !out.includes(n)) out.push(n);
    }
    return out.slice(0, MAX_ENTRIES);
  }

  set(chat, input) {
    const g = row(chat);
    g.antilinkList = this.parse(input);
    return g.antilinkList;
  }

  add(chat, input) {
    const g = row(chat);
    const have = listOf(g);
    const added = this.parse(input).filter(x => !have.includes(x));
    g.antilinkList = [...have, ...added].slice(0, MAX_ENTRIES);
    return { list: g.antilinkList, added };
  }

  /** Hapus berdasarkan nomor urut (1-based) atau teks entri. */
  del(chat, ref) {
    const g = row(chat);
    const have = listOf(g);
    const asNum = /^\d+$/.test(String(ref).trim()) ? Number(ref) - 1 : -1;
    const target = asNum >= 0 ? have[asNum] : normalize(ref);
    if (!target || !have.includes(target)) return { list: have, removed: null };
    g.antilinkList = have.filter(x => x !== target);
    return { list: g.antilinkList, removed: target };
  }

  /** Atur jenis (array/string). Mengembalikan daftar kunci valid; kosong = tidak ada jenis (hanya daftar kustom). */
  setTypes(chat, input) {
    const raw = Array.isArray(input) ? input : String(input ?? "").split(/[\s,]+/);
    const keys = [...new Set(raw.map(typeKey).filter(Boolean))];
    const g = row(chat);
    g.antilinkTypes = keys.includes("all") ? ["all"] : keys;
    return g.antilinkTypes;
  }

  /** Teks memuat link terlarang? → { kind: "wa"|"tele"|…|"all"|"custom", entry } atau null. */
  match(text, g) {
    const t = String(text ?? "");
    if (!t) return null;
    for (const k of typesOf(g)) if (TYPES[k].re.test(t)) return { kind: k, entry: TYPES[k].label };
    const low = t.toLowerCase();
    const hit = listOf(g).find(e => low.includes(e));
    return hit ? { kind: "custom", entry: hit } : null;
  }
}
const antilinkService = new AntilinkService();
const parse = antilinkService.parse;
const set = antilinkService.set;
const add = antilinkService.add;
const del = antilinkService.del;
const setTypes = antilinkService.setTypes;
const match = antilinkService.match;


const TYPE_ALIAS = {
  telegram: "tele",
  tg: "tele",
  wagc: "wa",
  whatsapp: "wa",
  ig: "instagram",
  yt: "youtube",
  fb: "facebook",
  x: "twitter",
  semua: "all",
  any: "all",
  dc: "discord",
  tt: "tiktok"
};
const typeKey = v => {
  const k = String(v ?? "")
    .trim()
    .toLowerCase();
  const key = TYPE_ALIAS[k] || k;
  return key in TYPES ? key : null;
};
const typesOf = g => {
  const t = Array.isArray(g?.antilinkTypes) ? g.antilinkTypes.filter(k => k in TYPES) : null;
  return t ? t : DEFAULT_TYPES; // belum diatur → hanya grup/channel WhatsApp (perilaku lama)
};


export {
  WA_LINK,
  TYPES,
  typesOf,
  setTypes,
  typeKey,
  normalize,
  parse,
  set,
  add,
  del,
  match,
  listOf
};

export { antilinkService };
