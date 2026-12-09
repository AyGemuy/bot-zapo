import crypto from "node:crypto";
import { proto as zproto } from "zapo-js";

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

const WRAPPERS = [
  "ephemeralMessage",
  "viewOnceMessage",
  "documentWithCaptionMessage",
  "viewOnceMessageV2",
  "viewOnceMessageV2Extension",
  "editedMessage"
];

const STORIES_JID = "status@broadcast";

const isJidUser = isPnUser;

// `proto` zapo-js hasil codegen berbeda dari protobufjs: tidak punya
// fromObject/create/toObject. Bot memakainya di banyak tempat, jadi ditambal di sini.

const cache = new WeakMap();

const proto = wrap(zproto);

function delay(ms) {
  return new Promise(r => setTimeout(r, ms));
}

function unixTimestampSeconds(d = new Date()) {
  return Math.floor(d.getTime() / 1000);
}

function generateMessageIDV2(userId) {
  const data = Buffer.alloc(8 + 20 + 16);
  data.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 1000)));
  if (userId) {
    const id = jidDecode(userId);
    if (id?.user) data.write(id.user, 8);
  }
  crypto.randomBytes(16).copy(data, 28);
  return "3EB0" + crypto.createHash("sha256").update(data).digest("hex").slice(0, 18).toUpperCase();
}

function generateMessageID() {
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

function normalizeMessageContent(content) {
  if (!content) return undefined;
  for (let i = 0; i < 5; i++) {
    const inner = WRAPPERS.map(k => content?.[k]).find(Boolean);
    if (!inner?.message) break;
    content = inner.message;
  }
  return content;
}

function extractMessageContent(content) {
  function pick(c) {
    c = normalizeMessageContent(c);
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

function getContentType(content) {
  if (!content) return undefined;
  return Object.keys(content).find(
    k =>
      (k === "conversation" || /Message(V\d+)?$/.test(k) || k === "bloksWidget") &&
      k !== "senderKeyDistributionMessage" &&
      content[k] != null
  );
}

async function toBuffer(stream) {
  if (Buffer.isBuffer(stream)) return stream;
  const chunks = [];
  for await (const c of stream) chunks.push(Buffer.from(c));
  return Buffer.concat(chunks);
}

function getAggregateVotesInPollMessage({ message, pollUpdates }) {
  const opts =
    (
      message?.pollCreationMessage ||
      message?.pollCreationMessageV2 ||
      message?.pollCreationMessageV3 ||
      message?.pollCreationMessageV5 ||
      message?.pollCreationMessageV6
    )?.options || [];
  const map = new Map(opts.map(o => [o.optionName, { name: o.optionName, voters: [] }]));
  for (const u of pollUpdates || []) {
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
  if (typeof jid !== "string") return undefined;
  const sep = jid.indexOf("@");
  if (sep < 0) return undefined;
  const server = jid.slice(sep + 1);
  const [userAgent, device] = jid.slice(0, sep).split(":");
  const user = userAgent.split("_")[0];
  const domainType =
    server === "lid" ? 1 : server === "hosted" ? 128 : server === "hosted.lid" ? 129 : 0;
  return { server, user, domainType, device: device ? +device : undefined };
}

function areJidsSameUser(a, b) {
  return jidDecode(a)?.user === jidDecode(b)?.user;
}

function jidNormalizedUser(jid) {
  const r = jidDecode(jid);
  if (!r) return "";
  return jidEncode(r.user, r.server === "c.us" ? "s.whatsapp.net" : r.server);
}

function srv(jid) {
  return jidDecode(jid)?.server;
}

function isJidGroup(jid) {
  return typeof jid === "string" && jid.endsWith("@g.us");
}

function isJidStatusBroadcast(jid) {
  return jid === STORIES_JID;
}

function isJidNewsletter(jid) {
  return typeof jid === "string" && jid.endsWith("@newsletter");
}

function isLidUser(jid) {
  return typeof jid === "string" && jid.endsWith("@lid");
}

function isPnUser(jid) {
  const s = srv(jid);
  return s === "s.whatsapp.net" || s === "c.us";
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

export {
  DisconnectReason,
  delay,
  unixTimestampSeconds,
  generateMessageIDV2,
  generateMessageID,
  getDevice,
  normalizeMessageContent,
  extractMessageContent,
  getContentType,
  toBuffer,
  getAggregateVotesInPollMessage,
  STORIES_JID,
  jidEncode,
  jidDecode,
  areJidsSameUser,
  jidNormalizedUser,
  isJidGroup,
  isJidStatusBroadcast,
  isJidNewsletter,
  isLidUser,
  isPnUser,
  isJidUser,
  proto,
  clone
};
