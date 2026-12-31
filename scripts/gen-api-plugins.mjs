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
// Nama perintah lama (dari paket plugin sebelumnya) → tetap bisa dipakai sebagai alias: scripts/api-aliases.json { "<id route>": ["nama", …] }
const legacy = fs.existsSync("scripts/api-aliases.json") ? JSON.parse(fs.readFileSync("scripts/api-aliases.json", "utf8")) : {};
const LIMITED = new Set(["ai", "gpt", "maker", "canvas", "download"]);

// 1) hapus hasil generate lama
const walk = d =>
  fs
    .readdirSync(d, { withFileTypes: true })
    .flatMap(e => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
let removed = 0;
for (const f of walk(PLUGINS))
  if (f.endsWith(".js") && fs.readFileSync(f, "utf8").includes(MARK)) (fs.rmSync(f), removed++);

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

// fitur yang sudah dinonaktifkan (API mati) tidak dibuat ulang
const off = new Set(
  walk(path.resolve("scripts/plugin-nonaktif"))
    .filter(f => f.endsWith(".js"))
    .map(f => /const API = \{"id":"([^"]+)"/.exec(fs.readFileSync(f, "utf8"))?.[1])
    .filter(Boolean)
);

let made = 0,
  shown = 0,
  skipped = 0;
for (const f of catalog.filter(x => !x.covered && !off.has(x.id) && !x.required.some(r => NEEDS_SECRET.test(r)))) {
  let name = slug(f.name);
  if (wanted.get(name) > 1 || taken.has(name)) name = `${slug(f.cat)}-${name}`;
  if (taken.has(name) || !name) {
    skipped++;
    continue;
  }
  const compact = name.replaceAll("-", "");
  const aliases = compact !== name && !taken.has(compact) ? [compact] : [];
  for (const l of legacy[f.id] ?? []) {
    const n = slug(l);
    if (n && n !== name && !aliases.includes(n) && !taken.has(n)) aliases.push(n);
  }
  const category = LABEL[f.cat] ?? "Tools";
  const rel = path.join(DIR[category] ?? "tools", `${name}.js`);
  if (files.has(rel)) {
    skipped++;
    continue;
  }
  [name, ...aliases].forEach(n => taken.add(n));
  files.add(rel);
  const primary = f.cat === "download" && f.params.includes("url") ? "url" : pickPrimary(f);
  const spec = {
    id: f.id,
    name,
    ...(f.versions?.length ? { versions: f.versions } : {}),
    params: f.params,
    required: f.required,
    ...(f.actions?.length ? { actions: f.actions } : {}),
    ...(f.options && Object.keys(f.options).length ? { options: f.options } : {}),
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
