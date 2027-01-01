import { setTimeout as sleep } from "node:timers/promises";
import { parseFlags } from "@/helper/utils/util.js";
import httpClient from "@/core/http.js";
import { extractLinks } from "@/core/link-input.js";

import { TtlMap } from "@/helper/ttlmap.js";
// "Magic" — fungsi pintar yang otomatis tersedia di ctx (dan dipakai handler untuk opsi deklaratif plugin).
//
// Di plugin cukup:
//   export default {
//     name: "demo", needs: ["media"], args: { min: 1, usage: "demo <teks>" }, cooldown: 10, timeout: 60, retry: 1,
//     async execute({ ctx }) { const who = ctx.target(); const n = ctx.num(0, { min: 1, max: 10, def: 3 }); … }
//   }
// Opsi deklaratif (dicek handler SEBELUM execute): owner, admin, botAdmin, group, private, premium, limit, register,
// nsfw, cooldown(dtk), plus yang baru → needs, args, timeout(dtk), retry.

const NUM_RE = /(?<![\w.])-?\d+(?:[.,]\d+)?(?![\w])/;

/** Cooldown per kunci (mis. per user+fitur). Mengembalikan sisa detik (0 = boleh jalan, sekaligus menandai terpakai). */
const _cd = new TtlMap({ max: 5000, ttl: 24 * 3600e3 });

// Pembantu plugin berbasis sub-perintah: "<cmd> <sub> <argumen>" → tabel handler, hasil tampil sebagai kartu rich.

const MAX_JSON = 3200;

const jidNum = j =>
  String(j || "")
    .split("@")[0]
    .split(":")[0];

const toJid = n => `${String(n).replaceAll(/\D/g, "")}@s.whatsapp.net`;

/** Jalankan fn dengan batas waktu (detik). 0/undefined = tanpa batas. */
async function withTimeout(fn, sec, label = "proses") {
  if (!sec) return fn();
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), sec * 1e3);
  try {
    return await Promise.race([
      fn(ac.signal),
      new Promise((_, rej) =>
        ac.signal.addEventListener("abort", () =>
          rej(
            Object.assign(new Error(`${label} melebihi batas ${sec} detik`), { code: "ETIMEOUT" })
          )
        )
      )
    ]);
  } finally {
    clearTimeout(timer);
  }
}

/** Coba ulang fn dengan backoff eksponensial + jitter. Hanya untuk galat sementara (jaringan / 429 / 5xx). */
async function retry(fn, { times = 2, base = 600, max = 5000, when = isTransient } = {}) {
  let last;
  for (let i = 0; i <= times; i++) {
    try {
      return await fn(i);
    } catch (e) {
      last = e;
      if (i === times || !when(e)) break;
      await sleep(Math.min(max, base * 2 ** i) * (0.75 + Math.random() * 0.5));
    }
  }
  throw last;
}

function isTransient(e) {
  const st = e?.response?.status ?? e?.status;
  if (st) return st === 408 || st === 425 || st === 429 || st >= 500;
  return /ECONNRESET|ETIMEDOUT|ECONNREFUSED|EAI_AGAIN|ENOTFOUND|UND_ERR|socket hang up|fetch failed|ETIMEOUT/i.test(
    `${e?.code ?? ""} ${e?.message ?? ""}`
  );
}

/** HTTP modern berbasis fetch bawaan Node: timeout + retry otomatis + parse otomatis (json/teks/buffer). */
async function http(
  url,
  {
    method = "GET",
    headers,
    json,
    body,
    query,
    as = "auto",
    timeout = 20,
    retries = 2,
    signal
  } = {}
) {
  const u = new URL(url);
  for (const [k, v] of Object.entries(query ?? {})) if (v != null) u.searchParams.set(k, v);
  const init = {
    method,
    headers: { "User-Agent": "Mozilla/5.0 (compatible; ZapoClient/1.0)", ...headers },
    body
  };
  if (json !== undefined) {
    init.body = JSON.stringify(json);
    init.headers["Content-Type"] ??= "application/json";
  }
  return retry(
    async () => {
      const res = await fetch(u, {
        ...init,
        signal: AbortSignal.any([AbortSignal.timeout(timeout * 1e3), ...(signal ? [signal] : [])])
      });
      if (!res.ok)
        throw Object.assign(new Error(`HTTP ${res.status} ${res.statusText}`), {
          status: res.status,
          response: res
        });
      if (as === "response") return res;
      if (as === "buffer") return Buffer.from(await res.arrayBuffer());
      if (as === "text") return res.text();
      if (as === "json") return res.json();
      const type = res.headers.get("content-type") || "";
      return type.includes("json")
        ? res.json()
        : type.startsWith("text/")
          ? res.text()
          : Buffer.from(await res.arrayBuffer());
    },
    { times: retries }
  );
}

function cooldown(key, sec) {
  const now = Date.now();
  const until = _cd.get(key) || 0;
  if (until > now) return Math.ceil((until - now) / 1e3);
  _cd.set(key, now + sec * 1e3);
  if (_cd.size > 5e3) for (const [k, v] of _cd) if (v < now) _cd.delete(k);
  return 0;
}

/** Pasang semua helper pintar ke ctx. Aman dipanggil berulang. */
function installMagic(ctx, { sock, app } = {}) {
  const args = () => ctx.args ?? [];
  const text = () => ctx.query ?? "";

  /** Target pengguna otomatis: @mention → reply → nomor di teks → (fallback) diri sendiri / null. */
  ctx.target = ({ self = false, index = 0 } = {}) => {
    const m = ctx.mentionedJid?.[index];
    if (m) return m;
    const q = ctx.quoted?.sender || ctx.quoted?.participant;
    if (q) return q;
    const n = text()
      .match(/(?<!\d)\+?(\d[\d\s-]{7,16}\d)(?!\d)/)?.[1]
      ?.replace(/\D/g, "");
    if (n && n.length >= 8 && n.length <= 15) return toJid(n);
    return self ? ctx.sender : null;
  };
  /** Nomor telepon polos dari ctx.target(). */
  ctx.targetNumber = opts => jidNum(ctx.target(opts)) || null;

  /** Argumen ke-i (setelah perintah); `def` bila kosong. */
  ctx.arg = (i = 0, def = "") => args()[i] ?? def;
  /** Angka dari argumen ke-i (atau pertama yang berupa angka bila i tidak diberikan), dengan batas min/max & default. */
  ctx.num = (i, { min = -Infinity, max = Infinity, def = null, int = false } = {}) => {
    const raw = i == null ? text().match(NUM_RE)?.[0] : args()[i];
    let v = Number(String(raw ?? "").replace(",", "."));
    if (!Number.isFinite(v)) return def;
    if (int) v = Math.trunc(v);
    return Math.min(max, Math.max(min, v));
  };
  /** Semua URL pada teks perintah + teks yang di-reply. */
  ctx.urls = () => extractLinks(`${text()} ${ctx.quoted?.text ?? ""}`);
  ctx.url = () => ctx.urls()[0] ?? null;
  /**
   * Flag bertipe + default dalam satu panggilan:  const f = ctx.flags({ v: 65, hd: false, scale: 2, style: "" })
   * `--v 12 --hd --scale=4 --style anime teks bebas` → { v: 12, hd: true, scale: 4, style: "anime", _: "teks bebas" }.
   * Tipe nilai mengikuti default (number/boolean/string/array); flag di luar default ikut sebagai string. `_` = teks tanpa flag.
   * Opsi kedua: { alias: { v: ["ver"] } }.
   */
  ctx.flags = (defaults = {}, { alias = {} } = {}) => {
    const { flags, rest } = parseFlags(text(), { alias, numbers: false });
    const out = { ...defaults };
    for (const [k, raw] of Object.entries(flags)) {
      const d = defaults[k];
      if (typeof d === "number")
        out[k] = Number.isFinite(Number(raw)) && raw !== true ? Number(raw) : d;
      else if (typeof d === "boolean")
        out[k] = raw === true || /^(1|true|ya|yes|on)$/i.test(String(raw));
      else if (Array.isArray(d))
        out[k] =
          raw === true
            ? d
            : String(raw)
                .split(/[,|]/)
                .map(x => x.trim())
                .filter(Boolean);
      else out[k] = raw === true && typeof d === "string" ? d : raw;
    }
    out._ = rest;
    return out;
  };
  /** Flag gaya CLI: `--hd` → true, `--lang=id` → "id", `-q 80` hanya bila short + value:true. Tidak ada → undefined. */
  ctx.flag = (name, { short, value = false } = {}) => {
    const a = args();
    for (let i = 0; i < a.length; i++) {
      const m = a[i].match(new RegExp(`^--${name}(?:=(.*))?$`));
      if (m) return m[1] ?? (value && a[i + 1] ? a[i + 1] : true);
      if (short && a[i] === `-${short}`) return value && a[i + 1] ? a[i + 1] : true;
    }
    return undefined;
  };
  /** Teks tanpa flag (--x / --x=nilai) → teks "bersih" untuk prompt. */
  ctx.clean = () =>
    text()
      .replaceAll(/(^|\s)--[a-z][\w-]*(=\S*)?/gi, " ")
      .replaceAll(/\s+/g, " ")
      .trim();
  /** Teks pintar: argumen, atau teks pesan yang di-reply. */
  ctx.input = () => ctx.clean() || ctx.quoted?.text || "";

  /** Media otomatis: dari pesan ini atau yang di-reply. `kind` opsional: "image" | "video" | "audio" | "sticker" | "document". */
  ctx.getMedia = async kind => {
    const src = ctx.quoted?.isMedia ? ctx.quoted : ctx.isMedia ? ctx : null;
    if (!src) return null;
    const type = String(src.mediaType || src.mtype || "")
      .replace(/Message$/i, "")
      .toLowerCase();
    if (kind && !type.includes(kind)) return null;
    const buffer = await (src.download ? src.download() : ctx.download());
    return buffer?.length
      ? {
          buffer,
          type,
          mime: src.mimetype || src.msg?.mimetype || "",
          fileName: src.fileName ?? null
        }
      : null;
  };

  /**
   * Ringkasan terkelompok & rapi dari ctx (read-only, dihitung saat diakses; tidak ikut tercetak/ter-spread).
   * ctx.meta.chat · .sender · .bot · .message · .command — nama lama (ctx.sender, ctx.isGroup, ...) tetap berlaku.
   */
  // `ctx.meta` dibaca sebagai ringkasan (chat/sender/bot/message/command), tetapi handler juga
  // menulis `ctx.meta = command.meta` (info plugin, mis. keluarga endpoint API). Karena itu
  // properti ini butuh setter: tanpa setter, penulisan di modul ESM melempar
  // "Cannot set property meta of #<Object> which has only a getter".
  let pluginMeta = null;
  Object.defineProperty(ctx, "meta", {
    configurable: true,
    enumerable: false,
    set: value => {
      pluginMeta = value && typeof value === "object" ? value : null;
    },
    get: () =>
      Object.freeze({
        chat: Object.freeze({
          id: ctx.chat,
          isGroup: Boolean(ctx.isGroup),
          isPrivate: Boolean(ctx.isPrivate),
          isChannel: Boolean(ctx.isChannel),
          isStatus: Boolean(ctx.isStatus),
          participants: ctx.participants ?? []
        }),
        sender: Object.freeze({
          jid: ctx.sender,
          number: ctx.senderNumber,
          phoneJid: ctx.userPhoneJid ?? null,
          name: ctx.pushName ?? ctx.pushname ?? "",
          isOwner: Boolean(ctx.isOwner),
          isRealOwner: Boolean(ctx.isROwner),
          isPremium: Boolean(ctx.isPremium),
          isAdmin: Boolean(ctx.isAdmin),
          isBot: Boolean(ctx.isBot)
        }),
        bot: Object.freeze({
          jid: ctx.botJid,
          lid: ctx.botLid ?? null,
          number: ctx.botNumber,
          isAdmin: Boolean(ctx.isBotAdmin)
        }),
        message: Object.freeze({
          key: ctx.key,
          id: ctx.key?.id,
          type: ctx.msgType ?? ctx.mtype,
          text: ctx.text ?? ctx.body ?? "",
          timestamp: ctx.messageTimestamp ?? ctx.timestamp,
          isEdited: Boolean(ctx.isEdited),
          isFromMe: Boolean(ctx.isFromMe),
          isMedia: Boolean(ctx.isMedia),
          mediaType: ctx.mediaType ?? null,
          mimetype: ctx.mimetype ?? null,
          isViewOnce: Boolean(ctx.isViewOnce),
          quoted: ctx.quoted ?? null,
          mentions: ctx.mentionedJid ?? ctx.mentions ?? []
        }),
        command: Object.freeze({
          prefix: ctx.prefix ?? "",
          name: ctx.command ?? ctx.cmd ?? "",
          args: ctx.args ?? [],
          text: ctx.q ?? ctx.query ?? ctx.text ?? ""
        }),
        // info dari definisi plugin (mis. { family: "download/tiktok" }); tidak pernah menimpa kunci di atas
        ...(pluginMeta ?? {})
      })
  });

  ctx.cooldown = (key, sec) => cooldown(`${ctx.sender}:${key}`, sec);
  ctx.sleep = ms => sleep(ms);
  ctx.retry = retry;
  ctx.timeout = withTimeout;
  ctx.http = http;
  ctx.axios = httpClient; // klien axios (class Http): get/post/put/delete/buffer, error → HttpError
  ctx.pick = arr => arr[Math.floor(Math.random() * arr.length)];
  ctx.mentionTag = jid => `@${jidNum(jid)}`;
  ctx.jidNumber = jidNum;
  return ctx;
}

/**
 * Validasi deklaratif `needs` / `args` dari definisi plugin. Mengembalikan pesan galat (string) atau null bila lolos.
 *   needs: "media" | "image" | "video" | "audio" | "sticker" | "quoted" | "text" | "mention" | "url" | "target" | ["image","text"]
 *   args : { min, max, usage, example }
 */
function checkNeeds(ctx, command) {
  const P = ctx.prefix || ".";
  const name = command.name || ctx.cmd;
  const usage = command.args?.usage || command.usage;
  const hint = usage
    ? `\n_Contoh:_ \`${P}${usage}\``
    : command.example
      ? `\n_Contoh:_ ${/^[^\w\s]/.test(command.example) ? command.example : P + command.example}`
      : "";
  const a = command.args;
  if (a) {
    const n = ctx.args?.length ?? 0;
    if (a.min != null && n < a.min && !ctx.quoted?.text)
      return `Argumen kurang (butuh minimal ${a.min}).${hint}`;
    if (a.max != null && n > a.max) return `Argumen terlalu banyak (maksimal ${a.max}).${hint}`;
  }
  const needs = [command.needs ?? []].flat();
  const type = src => String(src?.mediaType || src?.mtype || "").toLowerCase();
  const media = ctx.quoted?.isMedia ? ctx.quoted : ctx.isMedia ? ctx : null;
  for (const need of needs) {
    switch (need) {
      case "text":
        if (!ctx.query && !ctx.quoted?.text) return `Masukkan teks atau reply pesan teks.${hint}`;
        break;
      case "quoted":
        if (!ctx.quoted) return `Reply sebuah pesan untuk memakai *${name}*.${hint}`;
        break;
      case "mention":
      case "target":
        if (!ctx.target()) return `Tag (@) pengguna, reply pesannya, atau tulis nomornya.${hint}`;
        break;
      case "url":
        if (!ctx.url()) return `Sertakan link (http/https).${hint}`;
        break;
      case "media":
        if (!media) return `Kirim atau reply media (foto/video/audio/stiker).${hint}`;
        break;
      case "image":
      case "video":
      case "audio":
      case "sticker":
      case "document":
        if (!media || !type(media).includes(need))
          return `Kirim atau reply *${need === "image" ? "foto" : need}*.${hint}`;
        break;
    }
  }
  return null;
}

function jidOf(ctx, text = "") {
  const num = String(text).replaceAll(/\D/g, "");
  if (ctx.mentionedJid?.[0]) return ctx.mentionedJid[0];
  if (ctx.quoted?.sender) return ctx.quoted.sender;
  if (num.length >= 8) return `${num}@s.whatsapp.net`;
  return ctx.sender;
}

function asJson(text, fallback) {
  const t = String(text || "").trim();
  if (!t) return fallback;
  return JSON.parse(t);
}

function flagsOf(text) {
  const { flags, rest } = parseFlags(text, { raw: true });
  return { flags, rest };
}

function show(v) {
  if (v == null) return "-";
  if (typeof v === "string") return v;
  return JSON.stringify(
    v,
    (_, x) =>
      typeof x === "bigint" ? String(x) : x instanceof Uint8Array ? `<${x.length} byte>` : x,
    2
  );
}

/**
 * Jalankan sub-perintah.
 * table: { nama: { help, run: async ({ sock, ctx, args, text, flags }) => hasil } }
 * Hasil string → teks; objek/array → blok JSON; { card: spec } → kartu rich apa adanya.
 */
async function runSub(sock, ctx, { title, table, usage }) {
  const raw = (ctx.query || ctx.args?.join(" ") || "").trim();
  const [first = "", ...more] = raw.split(/\s+/);
  const sub = first.toLowerCase();
  const text = more.join(" ");
  const item = table[sub];
  const p = ctx.prefix || ".";
  if (!item) {
    const entries = Object.entries(table);
    const body = `*${title}*\n\n` + entries.map(([k, v]) => `◦ *${k}* — ${v.help}`).join("\n");
    // Tombol pilihan (single_select): semua sub-perintah bisa dijalankan tanpa mengetik.
    if (typeof ctx.pickList === "function") {
      const PER = 8;
      const sections = [];
      for (let i = 0; i < entries.length; i += PER) {
        sections.push({
          title: entries.length > PER ? `Bagian ${i / PER + 1}` : title.slice(0, 24),
          rows: entries.slice(i, i + PER).map(([k, v]) => ({
            title: k,
            description: v.help,
            id: `${p}${usage} ${k}`
          }))
        });
      }
      return ctx.pickList(title, [], { body, button: "Pilih", sections });
    }
    const rows = entries.map(([k, v]) => [`${p}${usage} ${k}`, v.help]);
    return ctx.send.card({
      title,
      text: "Pilih salah satu sub-perintah.",
      table: [["Perintah", "Fungsi"], ...rows],
      tip: "Contoh: " + `${p}${usage} ${Object.keys(table)[0]}`
    });
  }
  try {
    await ctx.react("⏳");
    const { flags, rest } = flagsOf(text);
    const out = await item.run({
      sock,
      ctx,
      args: rest.split(/\s+/).filter(Boolean),
      text: rest,
      flags
    });
    await ctx.react("✅");
    if (out?.card) return ctx.send.card(out.card);
    const body = show(out);
    if (typeof out === "string") return ctx.send.card({ title, text: body });
    return ctx.send.card({
      title: `${title} · ${sub}`,
      code: { lang: "json", code: body.slice(0, MAX_JSON) }
    });
  } catch (e) {
    await ctx.react("❌");
    return ctx.reply(`❌ ${title} · ${sub} gagal: ${e?.message || e}`);
  }
}

export {
  installMagic,
  checkNeeds,
  withTimeout,
  retry,
  http,
  cooldown,
  isTransient,
  sleep,
  jidNum,
  toJid,
  jidOf,
  asJson,
  flagsOf,
  runSub
};
