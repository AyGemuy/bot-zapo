// Kategori perintah: normalisasi nama (alias → kanonik) + auto-detect bila kosong/ambigu (folder, flag, kata kunci).
export const CATEGORIES = [
  "AI",
  "Anime",
  "Downloader",
  "Search",
  "Sticker",
  "Maker",
  "Tools",
  "Game",
  "RPG",
  "Fun",
  "Random",
  "Group",
  "Owner",
  "Info",
  "General",
  "Stalker",
  "NSFW",
  "Film",
  "Handler"
];
export const CATEGORY_ICON = {
  AI: "🤖",
  Anime: "🎌",
  Downloader: "📥",
  Search: "🔎",
  Sticker: "🎨",
  Maker: "🖼️",
  Tools: "🛠️",
  Game: "🎮",
  RPG: "⚔️",
  Fun: "🎉",
  Random: "🎲",
  Group: "👥",
  Owner: "👑",
  Info: "ℹ️",
  General: "🏠",
  Stalker: "🕵️",
  NSFW: "🔞",
  Film: "🎬",
  Handler: "⚙️"
};
// nama lain → kanonik
const ALIAS = {
  "fun & rpg": "Fun",
  "fun&rpg": "Fun",
  "owner & group": "Owner",
  "ai & audio": "AI",
  "ai & tools": "AI",
  information: "Info",
  informasi: "Info",
  internet: "Search",
  canvas: "Maker",
  developer: "Owner",
  settings: "Owner",
  setting: "Owner",
  user: "General",
  main: "General",
  sound: "Random",
  quotes: "Random",
  quote: "Random",
  media: "Tools",
  utility: "Tools",
  primbon: "Fun",
  newsletter: "Group",
  community: "Group",
  channel: "Group",
  admin: "Group",
  download: "Downloader",
  downloaders: "Downloader",
  sticker: "Sticker",
  stiker: "Sticker",
  games: "Game",
  islamic: "Info",
  ai: "AI"
};
// folder plugin → kategori bawaan
const DIR = {
  admim: "Group",
  anti: "Handler",
  cecan: "Random",
  tts: "AI",
  ai: "AI",
  anime: "Anime",
  downloader: "Downloader",
  film: "Film",
  game: "Game",
  general: "General",
  info: "Info",
  maker: "Maker",
  owner: "Owner",
  random: "Random",
  rpg: "RPG",
  search: "Search",
  stalker: "Stalker",
  sticker: "Sticker",
  tools: "Tools"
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
const GENERIC = new Set(["General", "Tools", ""]);
export function canonical(name) {
  const raw = String(name || "").trim();
  if (!raw) return "";
  const hit = CATEGORIES.find(c => c.toLowerCase() === raw.toLowerCase());
  return hit || ALIAS[raw.toLowerCase()] || "";
}
/** Kategori final untuk satu perintah. `declared` = nilai di plugin, `dir` = nama folder plugin. */
export function detectCategory({
  declared,
  dir,
  owner,
  group,
  admin,
  nsfw,
  name = "",
  description = ""
}) {
  let cat = canonical(declared);
  if (nsfw && cat !== "NSFW") cat = "NSFW";
  if (cat && !GENERIC.has(cat)) return cat;
  // deklarasi kosong/generik → petunjuk yang lebih spesifik
  if (owner) return "Owner";
  if (group && admin) return "Group";
  const byDir = DIR[String(dir || "").toLowerCase()];
  if (!cat && byDir) return byDir;
  if (cat && byDir && !GENERIC.has(byDir) && byDir !== "Handler")
    return byDir === cat ? cat : cat === "General" ? byDir : cat;
  if (cat) return cat;
  const text = `${name} ${description}`;
  for (const [rx, c] of KEYWORDS) if (rx.test(text)) return c;
  return byDir || (declared ? String(declared).trim() : "General");
}
