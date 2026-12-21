import { autobind } from "@/helper/autobind.js";
// Kategori perintah: normalisasi nama (alias → kanonik) + auto-detect bila kosong/ambigu (folder, flag, kata kunci).
const CATEGORIES = [
  "Main",
  "AI",
  "Voice",
  "Anime",
  "Film",
  "Downloader",
  "Search",
  "Sticker",
  "Maker",
  "Tools",
  "Game",
  "RPG",
  "Fun",
  "Group",
  "Owner",
  "Info",
  "Stalker",
  "NSFW",
  "Auto"
];

// nama lama / variasi → kanonik (nama lama tetap dikenali agar pengaturan tersimpan tidak rusak)
const ALIAS = {
  general: "Main",
  main: "Main",
  user: "Owner",
  handler: "Auto",
  anti: "Auto",
  random: "Fun",
  "fun & rpg": "Fun",
  "fun&rpg": "Fun",
  primbon: "Fun",
  sound: "Fun",
  quotes: "Fun",
  quote: "Fun",
  "owner & group": "Owner",
  developer: "Owner",
  settings: "Owner",
  setting: "Owner",
  "ai & audio": "Voice",
  "ai & tools": "AI",
  tts: "Voice",
  audio: "Voice",
  information: "Info",
  informasi: "Info",
  islamic: "Info",
  internet: "Search",
  canvas: "Maker",
  media: "Tools",
  utility: "Tools",
  newsletter: "Group",
  community: "Group",
  channel: "Group",
  admin: "Group",
  download: "Downloader",
  downloaders: "Downloader",
  stiker: "Sticker",
  games: "Game"
};
// folder plugin → kategori bawaan (folder baru = slug kategori; nama lama dipertahankan untuk kompatibilitas)
const DIR = {
  main: "Main",
  general: "Main",
  ai: "AI",
  voice: "Voice",
  tts: "Voice",
  anime: "Anime",
  film: "Film",
  downloader: "Downloader",
  search: "Search",
  sticker: "Sticker",
  maker: "Maker",
  tools: "Tools",
  game: "Game",
  rpg: "RPG",
  fun: "Fun",
  random: "Fun",
  cecan: "Fun",
  group: "Group",
  admim: "Group",
  owner: "Owner",
  info: "Info",
  stalker: "Stalker",
  nsfw: "NSFW",
  auto: "Auto",
  anti: "Auto"
};
const KEYWORDS = [
  [/\b(download|unduh|ytmp[34]|tiktok|instagram|mediafire|spotify|play)\b/i, "Downloader"],
  [/\b(sticker|stiker|emojimix|swm|toimg)\b/i, "Sticker"],
  [/\b(kick|promote|demote|tagall|hidetag|antilink|welcome|group|grup)\b/i, "Group"],
  [/\b(gpt|gemini|llama|ai |openai|imagine|chatbot)\b/i, "AI"],
  [/\b(game|tebak|kuis|quiz|trivia|suit|slot|judi)\b/i, "Game"],
  [/\b(cari|search|lirik|chord|wiki|google|kbbi)\b/i, "Search"],
  [/\b(brat|maker|logo|meme|canvas|quote)\b/i, "Maker"]
];
const GENERIC = new Set(["Main", "Tools", ""]);
/** categories: kumpulan fungsi modul ini dibungkus kelas (instance tunggal; fungsi bernama diekspor sebagai alias). */
class CategoriesService {
  constructor() {
    autobind(this, ["canonical", "detectCategory"]);
  }

  canonical(name) {
    const raw = String(name || "").trim();
    if (!raw) return "";
    const hit = CATEGORIES.find(c => c.toLowerCase() === raw.toLowerCase());
    return hit || ALIAS[raw.toLowerCase()] || "";
  }

  /** Kategori final untuk satu perintah. `declared` = nilai di plugin, `dir` = nama folder plugin. */
  detectCategory({ declared, dir, owner, group, admin, nsfw, name = "", description = "" }) {
    let cat = this.canonical(declared);
    if (nsfw && cat !== "NSFW") cat = "NSFW";
    if (cat && !GENERIC.has(cat)) return cat;
    // deklarasi kosong/generik → petunjuk yang lebih spesifik
    if (owner) return "Owner";
    if (group && admin) return "Group";
    const byDir = DIR[String(dir || "").toLowerCase()];
    if (!cat && byDir) return byDir;
    if (cat && byDir && !GENERIC.has(byDir) && byDir !== "Auto")
      return byDir === cat ? cat : cat === "Main" ? byDir : cat;
    if (cat) return cat;
    const text = `${name} ${description}`;
    for (const [rx, c] of KEYWORDS) if (rx.test(text)) return c;
    return byDir || (declared ? String(declared).trim() : "Main");
  }
}
const categoriesService = new CategoriesService();
const canonical = categoriesService.canonical;
const detectCategory = categoriesService.detectCategory;

export { CATEGORIES, canonical, detectCategory };

export { categoriesService };
