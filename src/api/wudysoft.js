// Pemanggil API wudysoft untuk plugin hasil generate (plugins/**/*.js bertanda `@generated wudysoft-api`).
// Tiap plugin punya spesifikasi sendiri (id, versi, param, wajib, action) dan memanggil callApi(ctx, API).
//   .<nama> <teks/url> [--v 12] [--param nilai] [--action x] [--raw]      mis.  .nano-banana kucing lucu --v 56
//   .<nama> --v list                                                       daftar versi + param
// Versi API dipilih lewat flag --v (ctx.flags); param lain lewat --nama nilai.
import { BLOCK } from "@/api/blocked.js";
import { apiBase } from "@/render/api-base.js";
import http from "@/core/http.js";
import { upload } from "@/media/upload.js";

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
export const pickPrimary = f => {
  const params = f.params.filter(p => p !== "action");
  return (
    f.required.find(p => params.includes(p) && !IMAGE_PARAMS.includes(p)) ??
    TEXT_PARAMS.find(p => params.includes(p)) ??
    null
  );
};
export const pickImage = f => IMAGE_PARAMS.find(p => f.params.includes(p)) ?? null;
const errText = v => (typeof v === "string" ? v : (v?.message ?? (v ? JSON.stringify(v) : "")));
/** Tebak jenis media dari nama kunci bila URL tanpa ekstensi (mis. imageUrl, video_url). */
const kindFromKey = key =>
  /video|mp4/i.test(key)
    ? "video"
    : /audio|mp3|music_url|sound/i.test(key)
      ? "audio"
      : /^(image|images|img|photo|imageurl|image_url|output_image)/i.test(key)
        ? "image"
        : null;
/** Hasil berupa data URI / base64 gambar → Buffer. */
function inlineImage(body) {
  const v = typeof body === "string" ? body : (body?.base64 ?? body?.image);
  if (typeof v !== "string") return null;
  const m = v.match(/^data:image\/[\w+.-]+;base64,(.+)$/s);
  if (m) return Buffer.from(m[1], "base64");
  return /^(iVBORw0KGgo|\/9j\/|R0lGOD|UklGR)[A-Za-z0-9+/=\s]{100,}$/.test(v)
    ? Buffer.from(v, "base64")
    : null;
}
const isUrl = s => /^https?:\/\/\S+$/i.test(String(s ?? ""));

/** Kumpulkan URL media + teks dari JSON apa pun; `prefer` = kunci respons yang dikenal (didahulukan). */
function harvest(data, prefer = []) {
  const urls = [];
  const seen = new Set();
  let text = "";
  const walk = (v, key = "", depth = 0) => {
    if (v == null || depth > 6) return;
    if (typeof v === "string") {
      if (isUrl(v)) {
        if (!seen.has(v)) {
          seen.add(v);
          urls.push({
            url: v,
            kind:
              Object.entries(EXT).find(([, re]) => re.test(v))?.[0] ?? kindFromKey(key) ?? "link",
            key
          });
        }
      } else if (!text && TEXT_KEY.test(key) && v.trim().length > 1) text = v.trim();
      return;
    }
    if (Array.isArray(v)) return v.slice(0, 20).forEach(x => walk(x, key, depth + 1));
    if (typeof v === "object") for (const [k, x] of Object.entries(v)) walk(x, k, depth + 1);
  };
  walk(data);
  const rank = u => {
    const i = prefer.indexOf(u.key);
    return i < 0 ? 99 : i;
  };
  urls.sort((a, b) => rank(a) - rank(b));
  return { urls, text };
}
const TEXT_KEY =
  /^(result|answer|text|message|response|content|output|reply|description|caption|translation|transcript|lyrics|data)$/i;
const short = (s, n = 3500) => (s.length > n ? `${s.slice(0, n)}…` : s);
const human = s =>
  String(s)
    .replaceAll(/[_-]+/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/^\w/, c => c.toUpperCase());
const scalar = v => ["string", "number", "boolean"].includes(typeof v);

/** Daftar objek pertama (mis. hasil pencarian) → baris bernomor "judul — tautan". */
function listLines(body) {
  const arr = Array.isArray(body)
    ? body
    : Object.values(body ?? {}).find(v => Array.isArray(v) && v.length && typeof v[0] === "object");
  if (!arr?.length || typeof arr[0] !== "object") return [];
  return arr.slice(0, 10).map((it, i) => {
    const title =
      it.title ??
      it.name ??
      it.judul ??
      it.text ??
      Object.values(it).find(v => typeof v === "string" && !isUrl(v)) ??
      `Item ${i + 1}`;
    const link = Object.values(it).find(isUrl);
    return `${i + 1}. ${short(String(title), 120)}${link ? `\n   ${link}` : ""}`;
  });
}
/** Pasangan label/nilai dari properti datar (judul, penulis, durasi, …). */
function fieldsOf(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return [];
  return Object.entries(body)
    .filter(
      ([k, v]) => scalar(v) && v !== "" && !isUrl(v) && !/^(status|success|code|ok)$/i.test(k)
    )
    .slice(0, 12)
    .map(([k, v]) => [human(k), short(String(v), 200)]);
}

async function present(ctx, res, f, raw) {
  const type = String(res.headers?.["content-type"] ?? "");
  const buf = Buffer.from(res.data);
  if (/^(image|video|audio)\//.test(type)) {
    const kind = type.split("/")[0];
    if (kind === "image") return ctx.replyImage(buf);
    if (kind === "video") return ctx.replyVideo(buf);
    return ctx.replyAudio(buf, { mimetype: type.split(";")[0] });
  }
  let data;
  const str = buf.toString("utf8");
  try {
    data = JSON.parse(str);
  } catch {
    return ctx.answer(short(str.trim() || "(kosong)"), { title: f.title });
  }
  if (raw) return ctx.reply("```" + short(JSON.stringify(data, null, 2)) + "```");
  if (
    data?.status === false ||
    data?.success === false ||
    data?.ok === false ||
    (data?.error && !data?.result)
  )
    return ctx.fail(errText(data.error ?? data.message) || "API mengembalikan error");
  const body = data?.result ?? data?.data ?? data;
  const inline = inlineImage(body);
  if (inline) return ctx.replyImage(inline);
  const found = harvest(body, f.resp);
  const { urls } = found;
  // ID tugas (proses asinkron) ditampilkan supaya status bisa dicek lagi.
  const task = body?.task_id ?? body?.taskId ?? data?.task_id ?? data?.taskId;
  const hint =
    task && f.actions?.includes("status")
      ? `Cek hasil: \`${ctx.prefix ?? "."}${f.name} --action status --task_id ${task}\``
      : "";
  const text = [found.text, hint].filter(Boolean).join("\n\n");
  const caption = [f.title && `*${f.title}*`, text && short(text, 900)].filter(Boolean).join("\n");
  const by = k => urls.filter(u => u.kind === k);
  const order = {
    image: ["image", "video", "audio"],
    video: ["video", "image", "audio"],
    audio: ["audio", "video", "image"]
  }[f.kind] ?? ["video", "image", "audio"];
  const send = {
    video: u => ctx.replyVideo(u.url, caption),
    audio: u => ctx.replyAudio(u.url),
    image: (u, i) => ctx.replyImage(u.url, i === 0 ? caption : "")
  };
  for (const kind of order) {
    const items = by(kind).slice(0, kind === "image" ? 4 : 1);
    let ok = 0;
    for (const [i, u] of items.entries()) {
      try {
        await send[kind](u, i);
        ok++;
      } catch {}
    }
    if (ok) {
      if (kind === "audio" && text) await ctx.answer(text, { title: f.title });
      return;
    }
  }
  // Tanpa media: teks → kartu jawaban; daftar → kartu daftar; selain itu → kartu field
  const links = urls
    .filter(u => u.kind === "link")
    .slice(0, 6)
    .map(u => `🔗 ${u.url}`);
  const lines = listLines(body);
  if (lines.length)
    return ctx.answer([text, ...lines].filter(Boolean).join("\n"), { title: f.title });
  if (typeof body === "string") return ctx.answer([body, ...links].join("\n"), { title: f.title });
  const fields = fieldsOf(body);
  if (text || !fields.length)
    return ctx.answer([text || short(JSON.stringify(body, null, 2), 1500), ...links].join("\n"), {
      title: f.title
    });
  return ctx.card({ title: f.title, text: links.join("\n") || undefined, fields });
}

export function usage(f, name, prefix) {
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

/** Spesifikasi: { id, name, versions?, params, required, actions?, method?, primary, image } — dibuat generator. */
export async function callApi(ctx, spec) {
  if (BLOCK.test(spec.id)) return ctx.fail("Fitur ini tidak tersedia.");
  let f = spec;
  const name = f.name;
  const latest = f.versions?.at(-1);
  const flags = ctx.flags({
    v: latest ?? 0,
    ver: 0,
    version: 0,
    post: false,
    raw: false,
    list: false
  });
  const version = flags.ver || flags.version || flags.v || 0;
  const vArg = ctx.flag("v", { value: true });
  if (flags.list || vArg === "list" || vArg === "?")
    return ctx.info(usage(f, name, ctx.prefix ?? "."));
  if (f.versions?.length && !f.versions.includes(version))
    return ctx.fail(`Versi ${version} tidak ada. Tersedia: ${fmtVersions(f)}`);
  // Parameter, action, metode, dan bentuk hasil mengikuti versi API yang dipilih.
  if (f.v?.[version]) {
    const { actions, method, kind, resp, ...base } = f;
    f = { ...base, ...f.v[version] };
  }
  const primary = pickPrimary(f);
  const imageParam = pickImage(f);
  const params = {};
  for (const [k, v] of Object.entries(flags)) if (!RESERVED.includes(k) && k !== "_") params[k] = v;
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
    const media = await ctx.getMedia("image").catch(() => null);
    if (media?.buffer) {
      const up = await upload(media.buffer);
      if (up.status) params[imageParam] = up.url;
    } else if (ctx.url()) params[imageParam] = ctx.url();
  }
  if (primary && !params[primary] && body)
    params[primary] = primary === imageParam ? (ctx.url() ?? body) : body;
  if (primary === "url" && !isUrl(params.url)) params.url = ctx.url() ?? params.url;
  const missing = f.required.filter(r => params[r] == null || params[r] === "");
  if (missing.length)
    return ctx.usage(
      `Parameter wajib: ${missing.join(", ")}\n\n${usage(f, name, ctx.prefix ?? ".")}`
    );
  await ctx.wait(`Memproses ${f.title ?? name}…`);
  const url = `${apiBase()}/api/${f.id}${version ? `/v${version}` : ""}`;
  const asPost = f.method !== "get" && (flags.post || f.method === "post" || JSON.stringify(params).length > 1500);
  try {
    const res = await http.request({
      url,
      method: asPost ? "POST" : "GET",
      ...(asPost ? { data: params } : { params }),
      responseType: "arraybuffer",
      timeout: 180e3,
      retries: asPost ? 0 : 1
    });
    return await present(ctx, res, f, flags.raw);
  } catch (e) {
    const wait = e.data?.retryAfter ? ` (coba lagi ${e.data.retryAfter} dtk)` : "";
    const detail = errText(e.data?.error?.message ?? e.data?.message ?? e.data?.error);
    return ctx.fail(
      `${detail ? `HTTP ${e.status}: ${short(detail, 300)}` : e.message}${wait}${f.versions?.length ? `\nCoba versi lain: \`--v <nomor>\` (${fmtVersions(f)})` : ""}`
    );
  }
}
