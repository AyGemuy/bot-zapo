// Pemanggil API wudysoft untuk plugin hasil generate (plugins/**/*.js bertanda `@generated wudysoft-api`).
// Tiap plugin punya spesifikasi sendiri (id, versi, param, wajib, action) dan memanggil callApi(ctx, API).
//   .<nama> <teks/url> [--v 12] [--param nilai] [--action x] [--raw]      mis.  .nano-banana kucing lucu --v 56
//   .<nama> --v list                                                       daftar versi + param
// Versi API dipilih lewat flag --v (ctx.flags); param lain lewat --nama nilai.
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
            kind: Object.entries(EXT).find(([, re]) => re.test(v))?.[0] ?? "link",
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

/** Pesan error dari berbagai bentuk respons API: {status:false,error}, {success:false,message}, {error:{message}}, {status:"error"}. */
export function errorOf(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) return null;
  const text = v => (typeof v === "string" ? v : (v?.message ?? v?.error ?? v?.msg ?? null));
  const failed =
    data.status === false ||
    data.success === false ||
    data.ok === false ||
    /^(error|fail|failed)$/i.test(String(data.status ?? "")) ||
    (data.error && data.result == null && data.data == null);
  if (!failed) return null;
  const msg = text(data.error) ?? text(data.message) ?? text(data.msg) ?? text(data.detail);
  return String(msg ?? "API mengembalikan error");
}
/** Error HTTP (http.js sudah men-decode badan error) → pesan dari API bila ada, selain itu pesan bawaan. */
function httpErrorMessage(e) {
  const d = e?.data;
  if (typeof d === "string" && /^\s*<(!doctype|html)/i.test(d)) return htmlError(d);
  const fromApi = d && typeof d === "object" ? (errorOf(d) ?? d.message) : null;
  return fromApi ? `${fromApi}${e.status ? ` (HTTP ${e.status})` : ""}` : (e?.message ?? "request gagal");
}

const isHtml = (type, str) => /text\/html/i.test(type) || /^\s*<(!doctype html|html[\s>])/i.test(str);
const unescapeHtml = s => String(s).replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
/** Halaman error HTML dari server → satu kalimat (deskripsi / judul halaman). */
export function htmlError(str) {
  const pick = re => re.exec(str)?.[1]?.trim();
  const desc = pick(/<meta\s+name="description"\s+content="([^"]*)"/i);
  const title = pick(/<title>([^<]*)<\/title>/i);
  const code = /\b(4\d\d|5\d\d)\b/.exec(title ?? "")?.[1];
  const msg = unescapeHtml(desc || title || "Server API membalas halaman web, bukan data");
  return code ? `${msg} (HTTP ${code})` : msg;
}
/** Buang kegagalan yang dibungkus sebagai balasan sukses (HTML / {status:false}). */
function checkResponse(res, f, needMedia) {
  const type = String(res.headers?.["content-type"] ?? "");
  if (/^(image|video|audio)\//.test(type)) return res;
  const str = Buffer.from(res.data).toString("utf8");
  if (isHtml(type, str) && !/html/i.test(f.id)) throw new Error(htmlError(str));
  let data;
  try {
    data = JSON.parse(str);
  } catch {
    return res;
  }
  const bad = errorOf(data);
  if (bad) throw new Error(bad);
  if (needMedia && !harvest(data?.result ?? data?.data ?? data).urls.length) throw new Error("Versi ini tidak mengembalikan media");
  return res;
}
/** Nama parameter yang diminta server, mis. "Parameter 'url' diperlukan". */
const askedParam = msg => /param(?:eter)?\s*['"`]?(\w+)['"`]?\s*(?:is\s+)?(?:diperlukan|dibutuhkan|wajib|required|harus)/i.exec(msg)?.[1];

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
  const apiError = errorOf(data);
  if (apiError) return ctx.fail(apiError);
  const body = data?.result ?? data?.data ?? data;
  const { urls, text } = harvest(body, f.resp);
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
    return ctx.answer([text ?? short(JSON.stringify(body, null, 2), 1500), ...links].join("\n"), {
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
  const opts = Object.entries(f.options ?? {}).filter(([k, v]) => k !== "action" && v.length);
  for (const [k, v] of opts.slice(0, 6))
    lines.push(`--${k}: ${v.slice(0, 12).join(" | ")}${v.length > 12 ? " | …" : ""}`);
  if (f.required.length) lines.push(`Wajib: ${f.required.join(", ")}`);
  lines.push(`Lainnya: \`--raw\` (JSON mentah)${f.versions?.length ? ", `--v list`" : ""}`);
  return lines.join("\n");
}

/** Spesifikasi: { id, name, versions?, params, required, actions?, method?, primary, image } — dibuat generator. */
export async function callApi(ctx, f) {
  const name = f.name;
  const primary = f.primary;
  const imageParam = f.image;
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
  // tautan yang diketik selalu dikirim sebagai `url` bila endpoint menerimanya (mis. download/capcut)
  const typedUrl = isUrl(body) ? body : ctx.url();
  if (typedUrl && f.params.includes("url") && !params.url && primary !== imageParam) params.url = typedUrl;
  const missing = f.required.filter(r => params[r] == null || params[r] === "");
  if (missing.length)
    return ctx.usage(
      `Parameter wajib: ${missing.join(", ")}\n\n${usage(f, name, ctx.prefix ?? ".")}`
    );
  await ctx.wait(`Memproses ${f.title ?? name}…`);
  const download = f.id.startsWith("download/");
  const explicit = /(^|\s)--(v|ver|version)\b/.test((ctx.args ?? []).join(" "));
  // downloader tanpa --v: coba versi terbaru, lalu mundur (maks 4) sampai ada media
  const queue = download && !explicit && f.versions?.length ? [...f.versions].reverse().slice(0, 4) : [version];
  const call = async (ver, extra) => {
    const sent = { ...params, ...extra };
    const asPost = flags.post || f.method === "post" || JSON.stringify(sent).length > 1500;
    const res = await http.request({
      url: `${apiBase()}/api/${f.id}${ver ? `/v${ver}` : ""}`,
      method: asPost ? "POST" : "GET",
      ...(asPost ? { data: sent } : { params: sent }),
      responseType: "arraybuffer",
      timeout: 180e3,
      retries: asPost ? 0 : 1
    });
    return flags.raw ? res : checkResponse(res, f, download);
  };
  let lastError;
  for (const ver of queue) {
    try {
      let res;
      try {
        res = await call(ver);
      } catch (e) {
        // server menyebut parameter yang kurang → isi dengan masukan pengguna, coba sekali lagi
        const need = askedParam(httpErrorMessage(e));
        const value = typedUrl ?? body;
        if (!need || !value || params[need]) throw e;
        res = await call(ver, { [need]: value });
      }
      const out = await present(ctx, res, f, flags.raw);
      await ctx.react(ctx._failedReply ? "❌" : "✅");
      return out;
    } catch (e) {
      lastError = e;
    }
  }
  await ctx.react("❌");
  const why = httpErrorMessage(lastError);
  if (f.versions?.length > 1) {
    // gagal: tawarkan versi lain lewat daftar pilihan (satu pesan, bukan teks panjang)
    const P = ctx.prefix ?? ".";
    const q = String(flags._ ?? "").replace(/"/g, "");
    return ctx.pickList(
      `Coba versi lain`,
      f.versions
        .filter(v => !queue.includes(v))
        .concat(queue)
        .map(v => ({ title: `Versi ${v}`, description: `${P}${name} ${q} --v ${v}`.slice(0, 72), id: `${P}${name} ${q} --v ${v}`.trim() })),
      { body: `⚠️ ${why}\n\nPilih versi API lain untuk dicoba.`, button: "Pilih versi", footer: `${f.title ?? name}` }
    );
  }
  return ctx.fail(why);
}
