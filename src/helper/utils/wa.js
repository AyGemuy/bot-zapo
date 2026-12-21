import crypto from "node:crypto";
import { RT } from "@/core/runtime.js";
import {
  delay as zDelay,
  getContentType as zGetContentType,
  isGroupJid,
  isLidJid,
  isNewsletterJid,
  isStatusBroadcastJid,
  isUserJid,
  parseJidFull,
  proto as zproto
} from "zapo-js";
import {
  WA_BIZ_BOT_TYPES,
  WA_BOT_DEFAULT_CAPABILITIES,
  WA_BOT_MSG_SECRET_BYTES,
  WA_BOT_NODE_ATTRS
} from "zapo-js/protocol";

const DisconnectReason = {
  connectionClosed: 428,
  connectionLost: 408,
  connectionReplaced: 440,
  timedOut: 408,
  loggedOut: 401,
  badSession: 500,
  restartRequired: 515,
  multideviceMismatch: 411,
  forbidden: 403,
  unavailableService: 503
};

const STORIES_JID = "status@broadcast";

const isJidUser = isPnUser;

// `proto` zapo-js hasil codegen berbeda dari protobufjs: tidak punya
// fromObject/create/toObject. Bot memakainya di banyak tempat, jadi ditambal di sini.

const cache = new WeakMap();

const proto = wrap(zproto);

// bawaan zapo-js
const delay = zDelay;

function toUnix(d = new Date()) {
  return Math.floor(d.getTime() / 1000);
}

function newId(userId) {
  const data = Buffer.alloc(8 + 20 + 16);
  data.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 1000)));
  if (userId) {
    const id = jidDecode(userId);
    if (id?.user) data.write(id.user, 8);
  }
  crypto.randomBytes(16).copy(data, 28);
  return "3EB0" + crypto.createHash("sha256").update(data).digest("hex").slice(0, 18).toUpperCase();
}

function newId1() {
  return "3EB0" + crypto.randomBytes(18).toString("hex").toUpperCase();
}

function getDevice(id) {
  return /^3A.{18}$/.test(id)
    ? "ios"
    : /^3E.{20}$/.test(id)
      ? "web"
      : /^(.{21}|.{32})$/.test(id)
        ? "android"
        : /^(3F|.{18}$)/.test(id)
          ? "desktop"
          : "unknown";
}

/**
 * Deteksi otomatis dari BENTUK pesan (tanpa daftar jenis manual):
 *  - node media  = objek ber-akhiran "Message" yang membawa ciri berkas (mediaKey/directPath/mimetype/…): image, video, audio, sticker, document, ptv, …
 *  - pembungkus  = objek ber-akhiran "Message" (atau MessageV2/V2Extension/V3…) yang berisi `.message` (ephemeral, viewOnce*, documentWithCaption, edited, botInvoke, …)
 */
const MEDIA_TRAITS = [
  "mediaKey",
  "directPath",
  "mimetype",
  "fileSha256",
  "fileLength",
  "url",
  "seconds",
  "caption",
  "viewOnce",
  "fileName",
  "width",
  "height"
];
const NOT_MEDIA = ["text", "matchedText", "vcard", "degreesLatitude"]; // teks / kontak / lokasi bukan media
const isMediaNode = v =>
  Boolean(v) &&
  typeof v === "object" &&
  !Array.isArray(v) &&
  !Buffer.isBuffer(v) &&
  !NOT_MEDIA.some(t => t in v) &&
  MEDIA_TRAITS.some(t => v[t] != null);
const mediaEntries = obj =>
  Object.entries(obj ?? {}).filter(([k, v]) => k.endsWith("Message") && isMediaNode(v));
const mediaKeyOf = obj => mediaEntries(obj)[0]?.[0] ?? null;
/** Nama jenis dari tipe pesan: "imageMessage" → "image". */
const mediaName = type =>
  String(type ?? "")
    .replace(/Message$/i, "")
    .toLowerCase();
/** Tipe (string) yang berarti media — dipakai hanya bila node pesannya tidak tersedia. */
const isMediaType = t =>
  /^(?:image|video|audio|sticker|lottieSticker|document|ptv)Message$/.test(String(t ?? ""));
const wrapperKey = (c, skip = []) =>
  c && typeof c === "object"
    ? Object.keys(c).find(
        k =>
          !skip.includes(k) &&
          /Message(?:V\d+\w*)?$/.test(k) &&
          c[k] &&
          typeof c[k] === "object" &&
          c[k].message &&
          typeof c[k].message === "object"
      )
    : undefined;
/** Buka semua pembungkus (maks `max` lapis). */
const unwrap = (content, { skip = [], max = 6 } = {}) => {
  for (let i = 0; i < max && content; i++) {
    const k = wrapperKey(content, skip);
    if (!k) break;
    content = content[k].message;
  }
  return content;
};
/** Ada pembungkus View Once (viewOnceMessage, V2, V2Extension, V3, …) pada objek ini? */
const hasViewOnce = o =>
  Boolean(o) && typeof o === "object" && Object.keys(o).some(k => /^viewOnceMessage/i.test(k));

function normContent(content) {
  return content ? unwrap(content, { skip: ["botForwardedMessage"], max: 5 }) : undefined;
}

function getContent(content) {
  function pick(c) {
    c = normContent(c);
    if (c?.buttonsMessage)
      return pick({
        [Object.keys(c.buttonsMessage).find(k => k.endsWith("Message") && c.buttonsMessage[k]) ||
        "conversation"]:
          c.buttonsMessage[
            Object.keys(c.buttonsMessage).find(k => k.endsWith("Message") && c.buttonsMessage[k])
          ]
      });
    return c;
  }
  return pick(content);
}

// bawaan zapo-js; hanya bloksWidget (tidak ber-akhiran "Message") yang ditambahkan bot
function getContentType(content) {
  if (!content) return undefined;
  return zGetContentType(content) ?? (content.bloksWidget != null ? "bloksWidget" : undefined);
}

async function toBuffer(stream) {
  if (Buffer.isBuffer(stream)) return stream;
  const chunks = [];
  for await (const c of stream) chunks.push(Buffer.from(c));
  return Buffer.concat(chunks);
}

function pollVotes({ message, pollUpdates }) {
  const opts =
    (
      message?.pollCreationMessage ||
      message?.pollCreationMessageV2 ||
      message?.pollCreationMessageV3 ||
      message?.pollCreationMessageV5 ||
      message?.pollCreationMessageV6
    )?.options ?? [];
  const map = new Map(opts.map(o => [o.optionName, { name: o.optionName, voters: [] }]));
  for (const u of pollUpdates ?? []) {
    const voter =
      u.pollUpdateMessageKey?.participant || u.pollUpdateMessageKey?.remoteJid || u.voter;
    for (const name of u.vote?.selectedOptions || u.selectedOptions || []) {
      const e = map.get(typeof name === "string" ? name : String(name));
      if (e && voter && !e.voters.includes(voter)) e.voters.push(voter);
    }
  }
  return [...map.values()];
}

function jidEncode(user, server, device, agent) {
  return `${user || ""}${agent ? `_${agent}` : ""}${device ? `:${device}` : ""}@${server || "s.whatsapp.net"}`;
}

function jidDecode(jid) {
  if (typeof jid !== "string" || !jid.includes("@")) return undefined;
  const domainOf = server =>
    server === "lid" ? 1 : server === "hosted" ? 128 : server === "hosted.lid" ? 129 : 0;
  try {
    // parser JID bawaan zapo-js (user, server, device)
    const { address } = parseJidFull(jid);
    return {
      server: address.server,
      user: address.user.split("_")[0],
      domainType: domainOf(address.server),
      device: address.device ? address.device : undefined
    };
  } catch {
    return undefined;
  }
}

function sameUser(a, b) {
  return jidDecode(a)?.user === jidDecode(b)?.user;
}

function jidNorm(jid) {
  const r = jidDecode(jid);
  if (!r) return "";
  return jidEncode(r.user, r.server === "c.us" ? "s.whatsapp.net" : r.server);
}

function srv(jid) {
  return jidDecode(jid)?.server;
}

// predikat JID bawaan zapo-js (dijaga agar aman untuk input non-string)
const str = f => jid => typeof jid === "string" && f(jid);
const isJidGroup = str(isGroupJid);
const isStatusJid = str(isStatusBroadcastJid);
const isNewsletter = str(isNewsletterJid);
const isLidUser = str(isLidJid);

function isPnUser(jid) {
  return typeof jid === "string" && (isUserJid(jid) || srv(jid) === "c.us");
}

function isType(v) {
  return v && (typeof v === "function" || typeof v === "object") && typeof v.encode === "function";
}

function clone(o) {
  return o && typeof o === "object" ? o : o;
}

function wrap(v) {
  if (!v || (typeof v !== "object" && typeof v !== "function")) return v;
  if (cache.has(v)) return cache.get(v);
  const extras = isType(v)
    ? {
        fromObject(o) {
          return o;
        },
        create(o = {}) {
          return { ...o };
        },
        toObject(o) {
          return o;
        },
        fromJSON(o) {
          return o;
        },
        toJSON(o) {
          return o;
        },
        verify() {
          return null;
        }
      }
    : null;
  const p = new Proxy(v, {
    get(t, k, r) {
      if (extras && k in extras && !(k in t)) return extras[k];
      const val = Reflect.get(t, k, r);
      return typeof k === "string" &&
        val &&
        (typeof val === "object" || typeof val === "function") &&
        !Array.isArray(val) &&
        /^[A-Z]/.test(k)
        ? wrap(val)
        : val;
    }
  });
  cache.set(v, p);
  return p;
}

// ── Signature rich (mengikuti zapo-js): <bot biz_bot="1"/>, messageSecret 32 byte, capability bot ──
const richSignOn = o => o?.richSign !== false && RT.rich.sign;
/** Node stanza bot (1P) — menandai pesan rich sebagai respons bot agar klien tidak minta verifikasi. */
const botNode = () => ({
  tag: "bot",
  attrs: { [WA_BOT_NODE_ATTRS.BIZ_BOT]: WA_BIZ_BOT_TYPES.ONE_P }
});
/** Gabungkan node bot ke additionalNodes (tanpa duplikat); `on=false` mengembalikan nodes apa adanya. */
function signNodes(nodes, on = true) {
  const list = Array.isArray(nodes) ? [...nodes] : [];
  if (on && !list.some(n => n?.tag === "bot")) list.push(botNode());
  return list.length ? list : undefined;
}
/** Lengkapi messageContextInfo pesan rich: messageSecret + capability bot (tidak menimpa yang sudah ada). */
function signContent(content, on = true) {
  if (!on || !content?.messageContextInfo) return content;
  const ctx = content.messageContextInfo;
  ctx.messageSecret ??= crypto.randomBytes(WA_BOT_MSG_SECRET_BYTES);
  const bm = (ctx.botMetadata ??= {});
  bm.capabilityMetadata ??= { capabilities: [...WA_BOT_DEFAULT_CAPABILITIES] };
  return content;
}

export {
  richSignOn,
  botNode,
  signNodes,
  signContent,
  isMediaNode,
  mediaEntries,
  mediaKeyOf,
  mediaName,
  isMediaType,
  wrapperKey,
  unwrap,
  hasViewOnce,
  DisconnectReason,
  delay,
  toUnix,
  newId,
  newId1,
  getDevice,
  normContent,
  getContent,
  getContentType,
  toBuffer,
  pollVotes,
  STORIES_JID,
  jidEncode,
  jidDecode,
  sameUser,
  jidNorm,
  isJidGroup,
  isStatusJid,
  isNewsletter,
  isLidUser,
  isPnUser,
  isJidUser,
  proto,
  clone
};
