// Pemanggil API wudysoft untuk plugin hasil generate (plugins/**/*.js bertanda `@generated wudysoft-api`).
// Tiap plugin punya spesifikasi sendiri (id, versi, param, wajib, action) dan memanggil callApi(ctx, API).
//   .<nama> <teks/url> [--v 12] [--param nilai] [--action x] [--raw]      mis.  .nano-banana kucing lucu --v 56
//   .<nama> --v list                                                       daftar versi + param
// Versi API dipilih lewat flag --v (ctx.flags); param lain lewat --nama nilai.
import * as chat from "@/api/ai-session.js";
import * as discovery from "@/api/api-discovery.js";
import * as learn from "@/api/api-learn.js";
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
const RESERVED = ["v", "ver", "version", "post", "raw", "list", "baru"];
const MEDIA_KEYS =
  /(video|mp4|image|img|photo|picture|thumbnail|poster|audio|mp3|music|sound|download|file|url|link|result|output|src)/i;
const EXT = {
  image: /\.(png|jpe?g|webp|gif)(\?|$)/i,
  video: /\.(mp4|webm|mov|mkv|m3u8)(\?|$)/i,
  audio: /\.(mp3|m4a|ogg|opus|wav|aac)(\?|$)/i
};

/**
 * Spesifikasi versi diambil otomatis dari server (GET /api/routes) lewat api-discovery.js —
 * tidak ada api-spec.json yang perlu dibuat manual. Bila belum ada jaringan, routeOf() null dan
 * aturan parameter mengikuti `const API = {...}` pada plugin (ditambah hasil belajar api-learn.js).
 */
const routeOf = (id, ver) => discovery.routeOf(id, ver);
const kindFromResp = resp => {
  if (!resp?.length) return null;
  for (const [kind, re] of [
    ["image", /^(image|imageurl|image_url|images|img|photo)$/i],
    ["video", /^(video|videourl|video_url|videos)$/i],
    ["audio", /^(audio|audiourl|audio_url|music)$/i],
    ["text", /^(answer|response|reply|content|text|translation|transcript|lyrics)$/i]
  ])
    if (resp.some(k => re.test(k))) return kind;
  return "data";
};
/** Nama parameter yang dibaca server untuk nama milik plugin (mis. message → prompt). */
const realName = (route, k) => (!route || route.p.includes(k) ? k : (route.al?.[k] ?? k));
const mainParam = (route, f) => {
  if (!route) return f.primary; // versi tanpa daftar parameter di server
  const own = f.primary && realName(route, f.primary);
  if (own && route.p.includes(own)) return own;
  const text = k => !IMAGE_PARAMS.includes(k) && k !== "action";
  return (
    route.r?.find(text) ??
    TEXT_PARAMS.find(k => route.p.includes(k)) ??
    (route.o ? f.primary : null)
  );
};
/** Spesifikasi plugin disesuaikan dengan implementasi server versi itu. */
function adapt(f, route) {
  if (!route) return f;
  const extra = route.o
    ? f.required.filter(r => realName(route, r) === r && !route.p.includes(r))
    : [];
  const image =
    f.image && route.p.includes(realName(route, f.image))
      ? realName(route, f.image)
      : (IMAGE_PARAMS.find(p => route.p.includes(p)) ?? (route.o ? f.image : null));
  return {
    ...f,
    params: [...new Set([...route.p, ...(route.o ? f.params : [])])],
    required: [...new Set([...(route.r ?? []), ...extra])],
    primary: mainParam(route, f),
    image,
    anyOf: route.any,
    perAction: route.a,
    resp: route.resp,
    kind: kindFromResp(route.resp)
  };
}
/** Ganti nama parameter sesuai server; nilai utama ikut dipindah bila versi itu membaca nama lain. */
function fitParams(params, route, from) {
  if (!route) return params;
  const out = {};
  for (const [k, v] of Object.entries(params)) out[realName(route, k)] ??= v;
  const main = mainParam(route, from);
  if (
    main &&
    out[main] == null &&
    from.primary &&
    params[from.primary] != null &&
    !route.p.includes(realName(route, from.primary))
  )
    out[main] = params[from.primary];
  return out;
}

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

// bukan isi unduhan: sampul, foto profil, logo, cuplikan
const JUNK_KEY = /thumb|cover|avatar|profile|logo|preview|icon|banner|artwork|author|poster/i;

// tautan halaman, bukan berkas
const PAGE_KEY = /canonical|permalink|source_?url|^source$|webpage|page_?url/i;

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

const BAD_TEXT =
  /^(invalid (request|prompt)\.?|something went wrong\b.{0,60}|message has error\b.{0,60}|server exception, please try again[\s\S]*|error occurred\.?|no answer received|no response( from ai)?\.?|tidak ada jawaban\.?|gagal (mengambil|mem-parsing|melanjutkan) (respons|response|karena)\b.{0,100}|getaddrinfo (ENOTFOUND|EAI_AGAIN)\b.{0,100}|.{0,80}deployment (could not be found|is currently unavailable)[\s\S]{0,200}|[\s\S]{0,40}copilot moved to a new app[\s\S]*|your image link:|karakter tidak ditemukan\.?)$/i;
const redact = s =>
  String(s)
    .replace(/\bsk-[\w-]{16,}/g, "sk-•••")
    .replace(/\b(ak|org)-[A-Za-z0-9]{8,}/g, "$1-•••")
    .replace(/\beyJ[\w-]{10,}\.[\w-]+\.[\w-]+/g, "•••");

/** Pesan error dari berbagai bentuk respons API: {status:false,error}, {success:false,message}, {error:{message}}, {status:"error"}. */
export function errorOf(data) {
  const EMPTY_MSG = "API tidak mengembalikan hasil";
  if (Array.isArray(data)) return data.length ? null : EMPTY_MSG;
  if (!data || typeof data !== "object") return null;
  const text = (v, d = 0) => {
    if (typeof v === "string") return v;
    const x = v?.message ?? v?.error ?? v?.msg ?? v?.[0] ?? null;
    return x && typeof x === "object" && d < 3 ? text(x, d + 1) : x;
  };
  // sebagian endpoint membalas HTTP 200 berisi kegagalan dalam berbagai bentuk
  if (typeof data.code === "string" && data.code.includes("showEmptyResult"))
    return "Sumber fitur ini sudah berubah (perlu diperbaiki di server)";
  const inner = data.result && typeof data.result === "object" ? data.result : null;
  if (inner?.success === false || /^(error|fail|failed)$/i.test(String(inner?.status ?? "")))
    return redact(
      String(
        text(inner.error) ?? text(inner.errors) ?? text(inner.message) ?? "API mengembalikan error"
      )
    ).slice(0, 300);
  if (typeof data.result === "string" && /^Error\b\s*:/.test(data.result))
    return data.result.slice(0, 300);
  // kalimat gagal yang dikirim di kolom jawaban, atau halaman web di dalam JSON
  for (const v of [
    data.result,
    data.answer,
    data.message,
    data.response,
    data.result?.data,
    data.result?.message,
    data.result?.text,
    data.data?.reply
  ]) {
    if (typeof v !== "string") continue;
    if (BAD_TEXT.test(v.trim())) return redact(v.trim()).slice(0, 300);
    if (/^\s*<(!doctype html|html[\s>])/i.test(v) && data.result === v)
      return "Server API membalas halaman web, bukan jawaban";
  }
  if (Number(data.code) >= 400 && Number(data.code) < 600 && (data.err || data.msg))
    return String(data.msg || data.err).slice(0, 300);
  const failed =
    data.status === false ||
    data.success === false ||
    data.ok === false ||
    data.error === true ||
    Number(data.status_code) >= 500 ||
    /^(error|fail|failed|gagal)$/i.test(String(data.status ?? "")) ||
    (data.error && data.result == null && data.data == null);
  if (failed) {
    const msg =
      text(data.error) ??
      text(data.error_message) ??
      text(data.message) ??
      text(data.msg) ??
      text(data.detail) ??
      (typeof data.result === "string" ? data.result : null);
    return /<(!doctype|html|head)\b/i.test(String(msg))
      ? "Sumber menolak permintaan (halaman verifikasi)"
      : redact(String(msg || "API mengembalikan error")).slice(0, 300);
  }
  const meta = /^(status|success|ok|code|status_?code|message_?id|mode|token|state|history)$/i;
  const blank = v =>
    v == null || v === "" || (typeof v === "object" && Object.values(v).every(blank));
  return Object.entries(data).every(([k, v]) => meta.test(k) || blank(v)) ? EMPTY_MSG : null;
}

/** Rahasia (token, state sesi, kunci) tidak boleh ikut tampil di chat. */
const SECRET =
  /^(token|state|key_?used|api_?key|auth|authorization|cookies?|pass(_?word)?|(access|refresh|id)_?token)$/i;
const scrub = (v, depth = 0) => {
  if (!v || typeof v !== "object" || depth > 6) return v;
  if (Array.isArray(v)) return v.map(x => scrub(x, depth + 1));
  return Object.fromEntries(
    Object.entries(v)
      .filter(([k]) => !SECRET.test(k))
      .map(([k, x]) => [k, scrub(x, depth + 1)])
  );
};
/** Jawaban berformat OpenAI: choices[0].message.content */
const choiceText = data => {
  const c = (data?.choices ?? data?.result?.choices ?? data?.data?.choices)?.[0];
  const t = c?.message?.content ?? c?.text;
  return typeof t === "string" ? t.trim() : "";
};

/** Error HTTP (http.js sudah men-decode badan error) → pesan dari API bila ada, selain itu pesan bawaan. */
function httpErrorMessage(e) {
  const d = e?.data;
  if (typeof d === "string" && /^\s*<(!doctype|html)/i.test(d)) return htmlError(d);
  const fromApi = d && typeof d === "object" ? (errorOf(d) ?? d.message) : null;
  return fromApi
    ? `${fromApi}${e.status ? ` (HTTP ${e.status})` : ""}`
    : (e?.message ?? "request gagal");
}

const isHtml = (type, str) =>
  /text\/html/i.test(type) || /^\s*<(!doctype html|html[\s>])/i.test(str);
const unescapeHtml = s =>
  String(s)
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n))
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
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
  if (
    needMedia &&
    !harvest(data?.result ?? data?.data ?? data).urls.some(
      u => !JUNK_KEY.test(u.key) && !PAGE_KEY.test(u.key)
    )
  )
    throw new Error("Versi ini tidak mengembalikan media");
  return res;
}
/** Nama parameter yang diminta server, mis. "Parameter 'url' diperlukan". */
const askedParam = msg =>
  /param(?:eter)?\s*['"`]?(\w+)['"`]?\s*(?:is\s+)?(?:diperlukan|dibutuhkan|wajib|required|harus)/i.exec(
    msg
  )?.[1];

/* ───────── kirim sesuai implementasi API (kind + resp pada spesifikasi plugin) ───────── */
const TEXT_FIELDS = [
  "result",
  "answer",
  "response",
  "reply",
  "content",
  "text",
  "output",
  "translation",
  "transcript",
  "lyrics",
  "message",
  "description",
  "data"
];
const MEDIA_FIELDS = {
  image: [
    "image",
    "imageUrl",
    "image_url",
    "images",
    "img",
    "photo",
    "result",
    "output",
    "url",
    "download",
    "downloadUrl",
    "link",
    "src",
    "file",
    "data"
  ],
  video: [
    "video",
    "videoUrl",
    "video_url",
    "videos",
    "result",
    "output",
    "url",
    "download",
    "downloadUrl",
    "link",
    "src",
    "file",
    "data"
  ],
  audio: [
    "audio",
    "audioUrl",
    "audio_url",
    "music",
    "result",
    "output",
    "url",
    "download",
    "downloadUrl",
    "link",
    "src",
    "file",
    "data"
  ]
};
const DATA_FIELDS = ["result", "output", "results", "data", "url", "download", "downloadUrl"];
const DATA_URI = /^data:([\w.+-]+\/[\w.+-]+);base64,(.+)$/s;
const isObj = v => v && typeof v === "object" && !Array.isArray(v);

/** Nilai field `key` di akar respons atau di dalam result/data. */
const fieldAt = (data, key) => {
  for (const box of [data, data?.result, data?.data])
    if (isObj(box) && box[key] != null && box[key] !== "") return box[key];
  return null;
};
/** Teks dari nilai field: string bukan tautan, daftar string, atau objek yang memuat field teks. */
function textIn(v, depth = 0) {
  if (typeof v === "string") return isUrl(v) || DATA_URI.test(v) ? "" : v.trim();
  if (Array.isArray(v))
    return v.every(x => typeof x === "string" && !isUrl(x)) ? v.join("\n").trim() : "";
  if (isObj(v) && depth < 2)
    for (const k of TEXT_FIELDS) {
      const t = textIn(v[k], depth + 1);
      if (t) return t;
    }
  return "";
}
/** Sumber media (tautan / data URI) dari nilai field media. */
function mediaIn(v, fields, depth = 0) {
  if (typeof v === "string") return isUrl(v) || DATA_URI.test(v) ? [v] : [];
  if (depth > 2 || !v || typeof v !== "object") return [];
  if (Array.isArray(v)) return v.flatMap(x => mediaIn(x, fields, depth + 1));
  for (const k of fields) {
    const found = mediaIn(v[k], fields, depth + 1);
    if (found.length) return found;
  }
  return [];
}
const toInput = src => {
  const m = DATA_URI.exec(src);
  return m ? Buffer.from(m[2], "base64") : src;
};
const kindOfSource = src => {
  const m = DATA_URI.exec(src);
  if (m) return /^(image|video|audio)\//.exec(m[1])?.[1] ?? null;
  return Object.entries(EXT).find(([, re]) => re.test(src))?.[0] ?? null;
};
async function sendMedia(ctx, kind, sources, caption) {
  let ok = 0;
  for (const [i, src] of sources.slice(0, kind === "image" ? 4 : 1).entries()) {
    try {
      if (kind === "image") await ctx.replyImage(toInput(src), i === 0 ? caption : "");
      else if (kind === "video") await ctx.replyVideo(toInput(src), caption);
      else await ctx.replyAudio(toInput(src));
      ok++;
    } catch (e) {
      console.warn("[api] gagal kirim media:", e?.message || e);
    }
  }
  return ok > 0;
}
/** true = sudah terkirim sesuai spesifikasi; false = spesifikasi tak ada / field-nya kosong → deteksi otomatis. */
async function sendBySpec(ctx, data, f) {
  if (!f.kind || !f.resp?.length || !isObj(data)) return false;
  const has = key => f.resp.includes(key);
  if (f.kind === "text") {
    const choice = choiceText(data);
    if (choice) {
      await ctx.answer(short(choice), { title: f.title });
      return true;
    }
    for (const key of TEXT_FIELDS.filter(has)) {
      const text = textIn(fieldAt(data, key));
      // "message": "success" hanyalah status, bukan isi jawaban
      if (!text || /^(ok|success|sukses|berhasil|done)$/i.test(text)) continue;
      await ctx.answer(short(text), { title: f.title });
      return true;
    }
    return false;
  }
  const fields = MEDIA_FIELDS[f.kind];
  if (fields) {
    for (const key of fields.filter(has)) {
      const sources = mediaIn(fieldAt(data, key), fields);
      if (!sources.length) continue;
      const kind = kindOfSource(sources[0]) ?? f.kind;
      return sendMedia(ctx, kind, sources, f.title ? `*${f.title}*` : "");
    }
    return false;
  }
  for (const key of DATA_FIELDS.filter(has)) {
    const value = fieldAt(data, key);
    if (typeof value !== "string") continue; // objek/daftar → penyaji otomatis
    const kind = kindOfSource(value);
    if (kind) return sendMedia(ctx, kind, [value], f.title ? `*${f.title}*` : "");
    if (isUrl(value) || DATA_URI.test(value)) return false;
    await ctx.answer(short(value.trim()), { title: f.title });
    return true;
  }
  return false;
}

/** Bentuk jawaban yang tidak memakai nama field umum (dari hasil tes API). */
function oddText(data) {
  const love = data?.conversationMessages?.messages;
  const found = [
    data?.generations?.[0]?.text, // ai-horde
    data?.candidates?.[0]?.raw_content, // cai
    data?.textContent, // aigirl, neko-mori
    data?.finalText, // jeeves
    data?.aiAnswer?.[0]?.answer, // mathful
    data?.Data?.code &&
      [data.Data.explanation, "```" + data.Data.code + "```"].filter(Boolean).join("\n\n"), // code-ai
    ...["text", "message", "body", "content"].map(k => data?.result?.ai_reply?.[k]), // romantic-ai
    Array.isArray(love) ? love.filter(m => m?.senderId).at(-1)?.body : null // love-scape
  ].find(v => typeof v === "string" && v.trim());
  return found ? found.trim() : "";
}

// penyesuaian per endpoint: parameter bawaan yang diwajibkan server, atau nama parameter lain untuk pesan
const EXTRA = {
  // endpoint ber-action: tanpa --action, pakai aksi yang paling masuk akal untuk tautan/teks biasa
  "download/ythub": { defaults: { action: "download" } },
  "download/realy2mate": { defaults: { action: "resolve" } },
  "download/ytmusic": { defaults: { action: "search" } },
  "download/snap-tube": { defaults: { action: "download" } },
  "ai/char-ai": { defaults: { provider: "herai" } },
  "ai/ai-chatbot-assistant": { defaults: { mode: "chat" } },
  "ai/olmo": { alias: "content" }
};

/** Jawaban obrolan berupa teks murni (tanpa media) beserta data mentahnya; null = sajikan seperti biasa. */
function chatReply(res, f) {
  if (/^(image|video|audio)\//.test(String(res.headers?.["content-type"] ?? ""))) return null;
  const str = Buffer.from(res.data).toString("utf8");
  let data;
  try {
    data = JSON.parse(str);
  } catch {
    return str.trim() && !/^\s*</.test(str) ? { text: str.trim(), data: null } : null;
  }
  if (errorOf(data)) return null;
  const body = data?.result ?? data?.data ?? data;
  // suara/tautan pelengkap tidak menghalangi balasan teks; gambar & video tetap disajikan sebagai media
  if (harvest(body, f.resp).urls.some(u => u.kind === "image" || u.kind === "video")) return null;
  let text = choiceText(data) || oddText(data);
  if (text) return { text, data };
  for (const key of TEXT_FIELDS) {
    text = textIn(fieldAt(data, key));
    if (text && !/^(ok|success|sukses|berhasil|done)$/i.test(text)) break;
    text = "";
  }
  text ||= typeof body === "string" ? textIn(body) : "";
  return text ? { text, data } : null;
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
  if (raw) return ctx.reply("```" + short(redact(JSON.stringify(data, null, 2))) + "```");
  const apiError = errorOf(data);
  if (apiError) return ctx.fail(apiError);
  if (await sendBySpec(ctx, data, f)) return;
  const choice = choiceText(data);
  if (choice) return ctx.answer(short(choice), { title: f.title });
  const body = scrub(data?.result ?? data?.data ?? data);
  const { urls, text } = harvest(body, f.resp);
  const caption = [f.title && `*${f.title}*`, text && short(text, 900)].filter(Boolean).join("\n");
  // downloader: bila ada media asli, sampul/foto profil/cuplikan tidak ikut dikirim
  const real = String(f.id).startsWith("download/")
    ? urls.filter(u => !JUNK_KEY.test(u.key))
    : urls;
  const by = k => (real.some(u => u.kind !== "link") ? real : urls).filter(u => u.kind === k);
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
    const items = by(kind).slice(0, kind === "image" ? 4 : 3);
    let ok = 0;
    for (const [i, u] of items.entries()) {
      try {
        await send[kind](u, i);
        ok++;
        if (kind !== "image") break; // video/audio: cukup satu, sisanya cadangan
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
  const primary = f.primary !== undefined ? f.primary : pickPrimary(f);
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

/** Validasi sebelum memanggil API: param wajib terisi, tautan benar, dan pilihan sesuai daftar. */
export function invalidInput(f, params) {
  const empty = v => v == null || v === true || v === false || String(v).trim() === "";
  const required = [...new Set([...f.required, ...(f.perAction?.[params.action] ?? [])])];
  const group = (f.anyOf ?? []).find(g => g.every(k => empty(params[k])));
  const missing = required.filter(r => empty(params[r]));
  if (!missing.length && group) return `Isi salah satu: ${group.join(" atau ")}`;
  if (missing.length)
    return `Parameter wajib: ${missing.join(", ")}${missing.includes(f.image) ? " (kirim/reply gambar atau beri link)" : ""}`;
  for (const key of ["url", "link", "imageUrl"])
    if (f.required.includes(key) && typeof params[key] === "string" && !isUrl(params[key]))
      return `--${key} harus berupa tautan http/https.`;
  const actions = f.actions ?? [];
  if (actions.length && !empty(params.action) && !actions.includes(String(params.action)))
    return `Action "${params.action}" tidak tersedia. Pilihan: ${actions.slice(0, 30).join(", ")}`;
  return null;
}

// Versi downloader yang benar-benar menghasilkan berkas. Diuji hidup ke API wudysoft
// (1 Jan 2027, scripts/tes-downloader.mjs); entri lain dari laporan sinkron 31 Des 2026.
// Perbarui kapan saja: `node scripts/tes-downloader.mjs --write` (pakai tautan di scripts/download-urls.json).
const WORKING_STATIC = {
  "download/tiktok": [30, 25, 23, 21, 19, 18, 15, 14, 11, 8, 6, 2],
  "download/instagram": [38, 37, 36, 30],
  "download/facebook": [10, 1],
  "download/pinterest": [18, 16, 14],
  "download/spotify": [8, 7, 6, 2],
  "download/save-tube": [3, 1],
  "download/likee": [3],
  "download/soundcloud": [23],
  "download/terabox": [22, 21],
  "download/mediafire": [4],
  "download/mega": [2],
  "download/sfile": [1],
  "download/crx": [1]
};

// Peta hidup: versi bawaan digabung hasil belajar dari panggilan sungguhan (api-learn.js).
// Versi yang dijawab 404/410 tidak pernah dicoba lagi; versi yang menjawab dipakai lebih dulu.
let WORKING = learn.workingMap(WORKING_STATIC);
export const refreshWorking = () => (WORKING = learn.workingMap(WORKING_STATIC));

// Spesifikasi & peta versi disegarkan sendiri di latar belakang (tanpa perintah manual).
discovery.startAutoRefresh();

/** Spesifikasi: { id, name, versions?, params, required, actions?, method?, primary, image } — dibuat generator. */
export async function callApi(ctx, spec, { text: follow, session: resumed, stale = false } = {}) {
  const name = spec.name;
  const latest = spec.versions?.at(-1);
  // follow = lanjutan sesi lewat balasan: seluruh pesan adalah prompt, tanpa flag
  const flags = follow
    ? { v: resumed.v ?? latest ?? 0, _: follow }
    : ctx.flags({
        v: latest ?? 0,
        ver: 0,
        version: 0,
        post: false,
        raw: false,
        list: false
      });
  const rawVersion = flags.ver || flags.version || flags.v || 0;
  const version = /^\d+$/.test(String(rawVersion)) ? Number(rawVersion) : rawVersion;
  const vArg = follow ? undefined : ctx.flag("v", { value: true });
  let route = routeOf(spec.id, version);
  let f = adapt(spec, route);
  // downloader tanpa --v: versi "working" terbaru dipakai sebagai acuan aturan param
  const explicitVer = /(^|\s)--(v|ver|version)\b/.test((ctx.args ?? []).join(" "));
  const bestEarly =
    f.id.startsWith("download/") && !explicitVer
      ? (WORKING[f.id] ?? []).filter(v => f.versions?.includes(v))
      : [];
  if (bestEarly.length && bestEarly[0] !== version) {
    route = routeOf(spec.id, bestEarly[0]) ?? route;
    f = adapt(spec, route);
  }
  // AI ber-action "chat": parameter utamanya prompt, sesi server (bila ada) lewat state
  const talk = chat.CHATS[spec.id];
  const typedAction = follow ? "" : String(ctx.flag("action", { value: true }) ?? "");
  const firstWord = String((follow ? "" : ctx.query) ?? "")
    .split(/\s+/)[0]
    ?.toLowerCase();
  const chatting =
    Boolean(talk?.action) &&
    (follow
      ? true
      : typedAction
        ? typedAction === "chat"
        : firstWord === "chat" || !spec.actions?.includes(firstWord));
  if (chatting) {
    const main = f.params.includes("prompt")
      ? "prompt"
      : (["question", "query", "message"].find(p => f.params.includes(p)) ?? "prompt");
    f = {
      ...f,
      primary: main,
      params: [...new Set([...f.params, main, ...(talk.state ? ["state"] : [])])],
      required: f.required.filter(r => r === "action" || r === main),
      perAction: undefined,
      anyOf: undefined
    };
  }
  const primary = f.primary;
  const imageParam = f.image;
  if (flags.list || vArg === "list" || vArg === "?")
    return ctx.info(usage(f, name, ctx.prefix ?? "."));
  if (f.versions?.length && !f.versions.includes(version))
    return ctx.fail(`Versi ${version} tidak ada. Tersedia: ${fmtVersions(f)}`);
  const params = {};
  for (const [k, v] of Object.entries(flags))
    if (!RESERVED.includes(k) && k !== "_") params[realName(route, k)] = v;
  let body = flags._ ?? "";
  if (f.actions?.length && !params.action && f.params.includes("action")) {
    const first = body.split(/\s+/)[0]?.toLowerCase();
    if (f.actions.includes(first)) {
      params.action = first;
      body = body.slice(first.length).trim();
    }
  }
  if (chatting) params.action = "chat";
  if (!body && ctx.quoted?.text) body = ctx.quoted.text;
  // saat lanjutan sesi, gambar/tautan milik pesan bot yang dibalas tidak ikut diambil
  const typedInReply = follow ? /https?:\/\/\S+/.exec(follow)?.[0] : undefined;
  const linkOf = () => (follow ? typedInReply : ctx.url());
  if (imageParam && !params[imageParam] && (!follow || ctx.hasOwnMedia)) {
    const media = await ctx.getMedia("image").catch(() => null);
    if (media?.buffer) {
      await ctx.react("⏳");
      const up = await upload(media.buffer).catch(e => ({ status: false, message: e?.message }));
      if (!up?.status) {
        await ctx.react("❌");
        return ctx.fail(`Gagal mengunggah gambar: ${up?.message ?? "coba lagi"}`);
      }
      params[imageParam] = up.url;
    } else if (linkOf()) params[imageParam] = linkOf();
  }
  if (primary && !params[primary] && body)
    params[primary] = primary === imageParam ? (linkOf() ?? body) : body;
  if (primary === "url" && !isUrl(params.url)) params.url = linkOf() ?? params.url;
  // tautan yang diketik selalu dikirim sebagai `url` bila endpoint menerimanya (mis. download/capcut)
  const typedUrl = isUrl(body) ? body : linkOf();
  if (typedUrl && f.params.includes("url") && !params.url && primary !== imageParam)
    params.url = typedUrl;
  // nilai bawaan endpoint yang mewajibkan mode/type (bisa ditimpa: --mode, --type, …)
  for (const [k, v] of Object.entries({ ...EXTRA[f.id]?.defaults, ...f.defaults })) params[k] ??= v;
  const problem = invalidInput(f, params);
  if (problem) return ctx.usage(`${problem}\n\n${usage(f, name, ctx.prefix ?? ".")}`);
  await ctx.react("⏳");
  const download = f.id.startsWith("download/");
  const session =
    !flags.raw && (chatting || chat.isChat(f)) && !(imageParam && params[imageParam])
      ? (resumed ?? chat.getSession(ctx.id ?? ctx.chat, ctx.sender, spec, { fresh: !!flags.baru }))
      : null;
  const question = params[primary];
  const explicit = explicitVer;
  // downloader tanpa --v: coba versi terbaru, lalu mundur (maks 4) sampai ada media
  refreshWorking();
  const alive = v => !learn.isDead(f.id, v);
  const best = (WORKING[f.id] ?? []).filter(v => f.versions?.includes(v) && alive(v));
  const queue =
    download && !explicit && f.versions?.length
      ? [...new Set([...best, ...[...f.versions].reverse().filter(alive)])].slice(0, 4)
      : [version];
  const knownOf = ver => [
    ...(routeOf(spec.id, ver)?.p ?? f.params),
    ...(talk?.state ? ["state"] : [])
  ];
  const call = async (ver, extra) => {
    const fitted = { ...fitParams(params, routeOf(spec.id, ver), f), ...extra };
    const main = session && (mainParam(routeOf(spec.id, ver), f) ?? primary);
    const sent = session ? chat.withHistory(fitted, session, main, knownOf(ver)) : fitted;
    const alias = EXTRA[f.id]?.alias;
    if (alias && main && sent[main]) sent[alias] ??= sent[main];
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
        try {
          res = await call(ver);
          // id server diterima tetapi jawabannya kosong → ulangi dengan riwayat
          if (
            session &&
            Object.keys(session.ref).length &&
            !chatReply(res, adapt(spec, routeOf(spec.id, ver)))
          )
            throw new Error("sesi server tidak memberi jawaban");
        } catch (e) {
          // sesi di server kedaluwarsa/ditolak → ulangi dengan sesi baru, riwayat disisipkan ke prompt
          if (!session || !Object.keys(session.ref).length) throw e;
          session.ref = {};
          res = await call(ver);
        }
      } catch (e) {
        // server menyebut parameter yang kurang → isi dengan masukan pengguna, coba sekali lagi
        const need = askedParam(httpErrorMessage(e));
        const value = typedUrl ?? body;
        if (need) learn.noteParam(f.id, ver, need);
        if (!need || !value || params[need]) throw e;
        res = await call(ver, { [need]: value });
      }
      const adapted = adapt(spec, routeOf(spec.id, ver));
      const reply = session && typeof question === "string" ? chatReply(res, adapted) : null;
      // versi ini menjawab: diingat supaya panggilan berikutnya langsung ke sini
      learn.noteOk(f.id, ver, {
        kind: adapted.kind,
        chat: Boolean(reply) || undefined
      });
      let out;
      if (reply) {
        // tampilan modern: tanpa judul fitur (mis. nama bot) dan tanpa bantuan tetap;
        // petunjuk hanya muncul bila pengguna membalas pesan AI yang sudah lama
        out = await ctx.answer(
          short(reply.text),
          stale ? { footer: "Kamu membalas pesan lama · balas pesan AI terbaru untuk lanjut" } : {}
        );
        session.v = ver;
        const known = knownOf(ver);
        chat.record(
          session,
          question,
          reply.text,
          out?.key?.id ?? out?.id,
          chat.refsFrom(reply.data, known)
        );
      } else out = await present(ctx, res, adapted, flags.raw);
      await ctx.react(ctx._failedReply ? "❌" : "✅");
      return out;
    } catch (e) {
      // versi yang tidak ada di server tidak dicoba lagi pada panggilan berikutnya
      if ([404, 410].includes(Number(e?.status))) learn.noteDead(f.id, ver);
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
        .map(v => ({
          title: `Versi ${v}`,
          description: `${P}${name} ${q} --v ${v}`.slice(0, 72),
          id: `${P}${name} ${q} --v ${v}`.trim()
        })),
      {
        body: `⚠️ ${why}\n\nPilih versi API lain untuk dicoba.`,
        button: "Pilih versi",
        footer: `${f.title ?? name}`
      }
    );
  }
  return ctx.fail(why);
}
