// Membuat satu berkas plugin per fitur API wudysoft dari scripts/api-catalog.json (hasil `npm run gen:api <folder pages/api>`).
//   npm run gen:api-plugins            → tulis plugins/<kategori>/<nama>.js untuk semua keluarga endpoint yang belum punya plugin
// Berkas hasil generate diberi tanda `@generated wudysoft-api`; dijalankan ulang, berkas bertanda itu dibuat ulang (yang kamu edit
// tanpa tanda itu tidak disentuh). Nama yang bentrok dengan perintah lain diberi awalan kategori.
import fs from "node:fs";
import path from "node:path";

import { pickImage, pickPrimary } from "@/api/wudysoft.js";
import { CommandLoader } from "@/core/loader.js";

const MARK = "@generated wudysoft-api";
const PLUGINS = path.resolve("src", "plugins");
const catalog = JSON.parse(fs.readFileSync(path.resolve("scripts/api-catalog.json"), "utf8"));
const NEEDS_SECRET = /^(apiKey|api_key|token|password|secret|key|authorization|cookie|session)$/i;
const LABEL = {
  ai: "AI",
  gpt: "AI",
  anime: "Anime",
  film: "Film",
  download: "Downloader",
  search: "Search",
  sticker: "Sticker",
  maker: "Maker",
  canvas: "Maker",
  tools: "Tools",
  apps: "Tools",
  mails: "Tools",
  misc: "Tools",
  "top-up": "Tools",
  music: "Tools",
  game: "Game",
  fun: "Fun",
  random: "Fun",
  sound: "Fun",
  quotes: "Fun",
  info: "Info",
  islami: "Info",
  news: "Info",
  other: "Info",
  stalker: "Stalker",
  nsfw: "NSFW"
};
const DIR = {
  AI: "ai",
  Anime: "anime",
  Film: "film",
  Downloader: "downloader",
  Search: "search",
  Sticker: "sticker",
  Maker: "maker",
  Tools: "tools",
  Game: "game",
  Fun: "fun",
  Info: "info",
  Stalker: "stalker",
  NSFW: "nsfw"
};
const LIMITED = new Set(["ai", "gpt", "maker", "canvas", "download"]);

// Nama endpoint di API bisa berganti (aiagents → ai-agents): cocokkan tanpa "-"/"_" supaya nama perintah lama tetap.
const norm = s => s.toLowerCase().replace(/[-_]/g, "");
const MOVED = {
  "download/aaplemusic": "download/apple-music",
  "game/tebak-siapa": "game/siapakah-aku",
  "other/artikata": "info/arti-kata",
  "other/artinama": "info/arti-nama"
};
const previous = new Map();

// 1) catat nama lama lalu hapus hasil generate lama
const walk = d =>
  fs
    .readdirSync(d, { withFileTypes: true })
    .flatMap(e => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
let removed = 0;
for (const f of walk(PLUGINS)) {
  if (!f.endsWith(".js")) continue;
  const code = fs.readFileSync(f, "utf8");
  if (!code.includes(MARK)) continue;
  const id = code.match(/\bid: "([^"]+)"/)?.[1] ?? code.match(/"id":\s*"([^"]+)"/)?.[1];
  if (id) {
    const mod = (await import(`file://${f}`)).default;
    previous.set(norm(MOVED[id] ?? id), {
      name: mod.name,
      aliases: mod.aliases ?? [],
      rel: path.relative(PLUGINS, f)
    });
  }
  fs.rmSync(f);
  removed++;
}

// 2) nama yang sudah dipakai plugin lain (nama + alias)
const loader = new CommandLoader({ dir: PLUGINS, logger: { log() {}, warn() {}, error() {} } });
await loader.loadAll();
const taken = new Set(loader.commandMap.keys());
const files = new Set(walk(PLUGINS).map(f => path.relative(PLUGINS, f)));

const slug = s =>
  String(s)
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");
const wanted = new Map();
for (const f of catalog) wanted.set(slug(f.name), (wanted.get(slug(f.name)) ?? 0) + 1);

let made = 0,
  shown = 0,
  skipped = 0;
// Plugin yang sudah ada diproses dulu agar namanya tidak direbut plugin baru.
const queue = catalog
  .filter(x => previous.has(norm(x.id)) || !x.covered)
  .filter(x => !x.required.some(r => NEEDS_SECRET.test(r)))
  .sort((a, b) => previous.has(norm(b.id)) - previous.has(norm(a.id)));
for (const f of queue) {
  const old = previous.get(norm(f.id));
  let name = old?.name ?? slug(f.name);
  if (!old && (wanted.get(name) > 1 || taken.has(name))) name = `${slug(f.cat)}-${name}`;
  if (taken.has(name) || !name) {
    skipped++;
    continue;
  }
  const extra = old ? [...old.aliases, slug(f.name)] : [name.replaceAll("-", "")];
  const aliases = [...new Set(extra)].filter(a => a && a !== name && !taken.has(a));
  const category = LABEL[f.cat] ?? "Tools";
  const rel = old?.rel ?? path.join(DIR[category] ?? "tools", `${name}.js`);
  if (files.has(rel) && !old) {
    skipped++;
    continue;
  }
  [name, ...aliases].forEach(n => taken.add(n));
  files.add(rel);
  const primary = pickPrimary(f);
  const spec = {
    id: f.id,
    name,
    ...(f.versions?.length ? { versions: f.versions, v: f.v } : {}),
    params: f.params,
    required: f.required,
    ...(f.actions?.length ? { actions: f.actions } : {}),
    ...(f.method ? { method: f.method } : {}),
    primary,
    image: pickImage(f),
    title: f.name.replaceAll(/[-_]+/g, " ").replace(/\b\w/g, c => c.toUpperCase()),
    ...(f.kind ? { kind: f.kind } : {}),
    ...(f.resp?.length ? { resp: f.resp } : {})
  };
  const ver = f.versions?.length ? ` · ${f.versions.length} versi` : "";
  const title = f.name.replaceAll(/[-_]+/g, " ").replace(/\b\w/g, c => c.toUpperCase());
  const desc = `${title} (API ${f.cat})${ver}`;
  const code = `// ${MARK} — /api/${f.id}${f.known ? "" : " (bentuk hasil belum dikenali: dirender otomatis)"}
import { callApi } from "@/api/wudysoft.js";

const API = ${JSON.stringify(spec)};

export default {
  name: ${JSON.stringify(name)},
  aliases: ${JSON.stringify(aliases)},
  description: ${JSON.stringify(desc)},
  example: ${JSON.stringify(`${name}${primary ? ` <${primary}>` : ""}${f.versions?.length ? ` --v ${f.versions.at(-1)}` : ""}`)},
  category: ${JSON.stringify(category)},
  limit: ${LIMITED.has(f.cat)},
  nsfw: ${f.cat === "nsfw"},
  cooldown: 5,${f.known ? "" : "\n  hidden: true,"}
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
`;
  const out = path.join(PLUGINS, rel);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, code);
  made++;
  if (f.known) shown++;
}
console.log(
  `dibuat ${made} plugin (${shown} tampil di menu, ${made - shown} tersembunyi), dilewati ${skipped}, dihapus lama ${removed}`
);
process.exit(0);
