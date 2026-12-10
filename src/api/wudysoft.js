// Perintah otomatis dari endpoint wudysoft (pages/api) yang belum punya plugin dan hasilnya dikenali. Data: src/api/catalog.json (dibuat `npm run gen:api <folder pages/api>`).
//   .<nama> <teks/url> [--v 12] [--param nilai] [--action x] [--raw]      mis.  .nano-banana kucing lucu --v 56
//   .<nama> --v list                                                       daftar versi
//   .apilist [kategori|kategori/nama]                                          penjelajah katalog
// Versi API dipilih lewat flag --v (alias --ver/--version); param lain lewat --nama nilai (ctx.flags).
import full from "./catalog.json" with { type: "json" };
import { apiBase } from "@/render/api-base.js";
import { app } from "@/core/state.js";
import http from "@/core/http.js";
import { upload } from "@/media/upload.js";

// Hanya fitur yang BELUM ada di plugin lama dan bentuk hasilnya dikenali dari kode API (known: ada kunci result/url/image/…).
const catalog = full.filter(f => f.known && !f.covered);

const CATEGORY = {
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
const LIMITED = new Set(["ai", "gpt", "maker", "canvas", "download"]);
const TEXT_PARAMS = [
  "prompt",
  "query",
  "q",
  "text",
  "url",
  "link",
  "input",
  "message",
  "question",
  "username",
  "id",
  "title",
  "name",
  "code",
  "html",
  "content"
];
const IMAGE_PARAMS = ["imageUrl", "image", "img", "photo", "images"];
const RESERVED = ["v", "ver", "version", "post", "raw", "list"];
const MEDIA_KEYS =
  /(video|mp4|image|img|photo|picture|thumbnail|poster|audio|mp3|music|sound|download|file|url|link|result|output|src)/i;
const EXT = {
  image: /\.(png|jpe?g|webp|gif)(\?|$)/i,
  video: /\.(mp4|webm|mov|mkv|m3u8)(\?|$)/i,
  audio: /\.(mp3|m4a|ogg|opus|wav|aac)(\?|$)/i
};

const fmtVersions = f => {
  const v = f.versions ?? [];
  if (!v.length) return "";
  const ranges = [];
  for (const n of v) {
    const last = ranges.at(-1);
    if (last && last[1] === n - 1) last[1] = n;
    else ranges.push([n, n]);
  }
  return ranges.map(([a, b]) => (a === b ? a : `${a}-${b}`)).join(", ");
};
const pickPrimary = f => {
  const params = f.params.filter(p => p !== "action");
  return (
    f.required.find(p => params.includes(p) && !IMAGE_PARAMS.includes(p)) ??
    TEXT_PARAMS.find(p => params.includes(p)) ??
    null
  );
};
const pickImage = f => IMAGE_PARAMS.find(p => f.params.includes(p)) ?? null;
const isUrl = s => /^https?:\/\/\S+$/i.test(String(s ?? ""));

/** Kumpulkan URL media + teks dari JSON apa pun (prioritas kunci yang bermakna). */
function harvest(data) {
  const urls = [];
  const seen = new Set();
  let text = "";
  const walk = (v, key = "", depth = 0) => {
    if (v == null || depth > 6) return;
    if (typeof v === "string") {
      if (isUrl(v)) {
        if (!seen.has(v)) {
          seen.add(v);
          const kind =
            Object.entries(EXT).find(([, re]) => re.test(v))?.[0] ??
            (MEDIA_KEYS.test(key) ? "link" : "link");
          urls.push({ url: v, kind, key });
        }
      } else if (
        !text &&
        /^(result|answer|text|message|response|content|output|reply|description|caption|title|data)$/i.test(
          key
        ) &&
        v.length > 1
      )
        text = v;
      return;
    }
    if (Array.isArray(v)) return v.slice(0, 20).forEach(x => walk(x, key, depth + 1));
    if (typeof v === "object") for (const [k, x] of Object.entries(v)) walk(x, k, depth + 1);
  };
  walk(data);
  return { urls, text };
}
const short = (s, n = 3500) => (s.length > n ? `${s.slice(0, n)}…` : s);
function summarize(data) {
  const body = data?.result ?? data?.data ?? data;
  if (typeof body === "string") return body;
  const flat = Object.entries(
    body && typeof body === "object" && !Array.isArray(body) ? body : { hasil: body }
  )
    .filter(([, v]) => v == null || ["string", "number", "boolean"].includes(typeof v))
    .slice(0, 25)
    .map(([k, v]) => `• *${k}*: ${v}`);
  return flat.length ? flat.join("\n") : "```" + short(JSON.stringify(body, null, 2)) + "```";
}

async function present(ctx, res, raw) {
  const type = String(res.headers?.["content-type"] ?? "");
  const buf = Buffer.from(res.data);
  if (/^(image|video|audio)\//.test(type)) {
    const kind = type.split("/")[0];
    return kind === "image"
      ? ctx.replyImage(buf)
      : kind === "video"
        ? ctx.replyVideo(buf)
        : ctx.replyAudio(buf, { mimetype: type.split(";")[0] });
  }
  let data;
  const str = buf.toString("utf8");
  try {
    data = JSON.parse(str);
  } catch {
    return ctx.reply(short(str.trim() || "(kosong)"));
  }
  if (raw) return ctx.reply("```" + short(JSON.stringify(data, null, 2)) + "```");
  if (data?.status === false || (data?.error && !data?.result))
    return ctx.reply(`❌ ${data.error ?? data.message ?? "API mengembalikan error"}`);
  const { urls, text } = harvest(data?.result ?? data?.data ?? data);
  const caption = text ? short(text, 900) : "";
  const videos = urls.filter(u => u.kind === "video");
  const images = urls.filter(u => u.kind === "image");
  const audios = urls.filter(u => u.kind === "audio");
  const tryMedia = async (fn, u) => {
    try {
      await fn(u.url);
      return true;
    } catch {
      return false;
    }
  };
  if (videos[0] && (await tryMedia(url => ctx.replyVideo(url, caption), videos[0]))) return;
  if (images.length) {
    let ok = 0;
    for (const [i, u] of images.slice(0, 4).entries())
      if (await tryMedia(url => ctx.replyImage(url, i === 0 ? caption : ""), u)) ok++;
    if (ok) return;
  }
  if (audios[0] && (await tryMedia(url => ctx.replyAudio(url), audios[0]))) {
    if (caption) await ctx.reply(caption);
    return;
  }
  const links = urls.slice(0, 6).map(u => `• ${u.url}`);
  const body = text || summarize(data);
  return ctx.reply(
    short(
      links.length && !text
        ? `${summarize(data)}`
        : body + (links.length ? `\n\n${links.join("\n")}` : "")
    )
  );
}

function usage(f, name, prefix) {
  const primary = pickPrimary(f);
  const lines = [`*${f.id}*  ·  ${prefix}${name}${primary ? ` <${primary}>` : ""}`];
  if (f.versions?.length)
    lines.push(`Versi: ${fmtVersions(f)}  →  \`--v <nomor>\` (default ${f.versions.at(-1)})`);
  if (f.actions?.length)
    lines.push(
      `Action: ${f.actions.slice(0, 30).join(", ")}${f.actions.length > 30 ? ", …" : ""}  →  \`--action <nama>\``
    );
  const other = f.params.filter(p => p !== primary && p !== "action");
  if (other.length)
    lines.push(
      `Param: ${other
        .slice(0, 24)
        .map(p => `--${p}`)
        .join(" ")}`
    );
  if (f.required.length) lines.push(`Wajib: ${f.required.join(", ")}`);
  lines.push(`Lainnya: \`--raw\` (JSON mentah)${f.versions?.length ? ", `--v list`" : ""}`);
  return lines.join("\n");
}

function makeCommand(f, name, aliases) {
  const primary = pickPrimary(f);
  const imageParam = pickImage(f);
  const latest = f.versions?.at(-1);
  return {
    name,
    aliases,
    description: `API wudysoft · ${f.id}${f.versions?.length ? ` · v${fmtVersions(f)}` : ""}`,
    example: `${name} ${primary ? `<${primary}>` : ""}${latest ? ` --v ${latest}` : ""}`.trim(),
    category: CATEGORY[f.cat] ?? "Tools",
    limit: LIMITED.has(f.cat),
    nsfw: f.cat === "nsfw",
    cooldown: 5,
    tags: ["api", f.cat],
    async execute({ ctx }) {
      const flags = ctx.flags({
        v: latest ?? 0,
        ver: 0,
        version: 0,
        post: false,
        raw: false,
        list: false
      });
      let version = flags.ver || flags.version || flags.v || 0;
      const vArg = ctx.flag("v", { value: true });
      if (flags.list || vArg === "list" || vArg === "?")
        return ctx.reply(usage(f, name, ctx.prefix ?? "."));
      if (f.versions?.length && !f.versions.includes(version))
        return ctx.reply(`Versi ${version} tidak ada. Tersedia: ${fmtVersions(f)}`);
      const params = {};
      for (const [k, v] of Object.entries(flags))
        if (!RESERVED.includes(k) && k !== "_") params[k] = v;
      let body = flags._ ?? "";
      if (f.actions?.length && !params.action && f.params.includes("action")) {
        const first = body.split(/\s+/)[0]?.toLowerCase();
        if (f.actions.includes(first)) {
          params.action = first;
          body = body.slice(first.length).trim();
        }
      }
      if (!body && ctx.quoted?.text) body = ctx.quoted.text;
      if (imageParam && !params[imageParam]) {
        const fromText = ctx.urls().find(u => !/^\s*$/.test(u));
        const media = await ctx.getMedia("image").catch(() => null);
        if (media?.buffer) {
          const up = await upload(media.buffer);
          if (up.status) params[imageParam] = up.url;
        } else if (fromText) params[imageParam] = fromText;
      }
      if (primary && !params[primary] && body)
        params[primary] = primary === imageParam ? (ctx.url() ?? body) : body;
      if (primary === "url" && !isUrl(params.url)) params.url = ctx.url() ?? params.url;
      const missing = f.required.filter(r => params[r] == null || params[r] === "");
      if (missing.length)
        return ctx.reply(
          `Parameter wajib: ${missing.join(", ")}\n\n${usage(f, name, ctx.prefix ?? ".")}`
        );
      await ctx.react("⏳");
      const url = `${apiBase()}/api/${f.id}${version ? `/v${version}` : ""}`;
      const asPost = flags.post || f.method === "post" || JSON.stringify(params).length > 1500;
      try {
        const res = await http.request({
          url,
          method: asPost ? "POST" : "GET",
          ...(asPost ? { data: params } : { params }),
          responseType: "arraybuffer",
          timeout: 180e3,
          retries: asPost ? 0 : 1
        });
        return await present(ctx, res, flags.raw);
      } catch (e) {
        return ctx.reply(
          `❌ ${e.message}${f.versions?.length ? `\nCoba versi lain: \`--v <nomor>\` (${fmtVersions(f)})` : ""}`
        );
      }
    }
  };
}

/** Semua perintah API. Nama bentrok dengan plugin lain tidak ditimpa (selalu tetap bisa lewat `.apilist <id>`). */
export function buildCommands(taken = app.runtime?.loader?.commandMap ?? new Map()) {
  const used = new Set(taken.keys());
  const slug = s =>
    String(s)
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "");
  const nameCount = new Map();
  for (const f of catalog) nameCount.set(slug(f.name), (nameCount.get(slug(f.name)) ?? 0) + 1);
  const cmds = [];
  for (const f of catalog) {
    let name = slug(f.name);
    if (nameCount.get(name) > 1 || used.has(name)) name = `${slug(f.cat)}-${name}`;
    if (used.has(name)) continue;
    used.add(name);
    const compact = name.replaceAll("-", "");
    const aliases = compact !== name && !used.has(compact) ? [compact] : [];
    aliases.forEach(a => used.add(a));
    f.cmd = name;
    cmds.push(makeCommand(f, name, aliases));
  }
  const byId = new Map(catalog.map(f => [f.id, f]));
  cmds.push({
    name: "apilist",
    aliases: ["apicat", "katalogapi"],
    description: `Jelajahi ${catalog.length} endpoint API wudysoft`,
    example: "apilist ai",
    category: "Tools",
    tags: ["api"],
    async execute({ ctx }) {
      const q = (ctx.arg(0) ?? "").toLowerCase();
      const prefix = ctx.prefix ?? ".";
      if (!q) {
        const cats = {};
        for (const f of catalog) cats[f.cat] = (cats[f.cat] ?? 0) + 1;
        return ctx.reply(
          `*API wudysoft* — ${catalog.length} endpoint\n\n${Object.entries(cats)
            .map(([c, n]) => `• ${c} (${n})`)
            .join("\n")}\n\nContoh: \`${prefix}api ai\` · \`${prefix}api ai/nano-banana\``
        );
      }
      const hit = byId.get(q);
      if (hit) return ctx.reply(usage(hit, hit.cmd ?? hit.name, prefix));
      const list = catalog.filter(f => f.cat === q || f.id.includes(q));
      if (!list.length) return ctx.reply(`Tidak ada endpoint untuk "${q}".`);
      const page = Math.max(1, Number(ctx.arg(1, 1)) || 1);
      const per = 60;
      const rows = list
        .slice((page - 1) * per, page * per)
        .map(
          f => `${prefix}${f.cmd ?? f.name}${f.versions?.length ? ` (v${f.versions.length})` : ""}`
        );
      return ctx.reply(
        `*${q}* — ${list.length} endpoint (hal ${page}/${Math.ceil(list.length / per)})\n\n${rows.join("\n")}`
      );
    }
  });
  return cmds;
}
