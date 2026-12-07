import crypto from "crypto";
import { jidDecode } from "./jid.js";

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
const Browsers = {
  ubuntu(b) {
    return ["Ubuntu", b, "22.04.4"];
  },
  macOS(b) {
    return ["Mac OS", b, "14.4.1"];
  },
  zapo(b) {
    return ["Zapo", b, "1.12.0"];
  },
  windows(b) {
    return ["Windows", b, "10.0.22631"];
  },
  appropriate(b) {
    return ["Ubuntu", b, "22.04.4"];
  }
};
const BufferJSON = {
  replacer(_, v) {
    return v?.type === "Buffer" && Array.isArray(v.data)
      ? { type: "Buffer", data: Buffer.from(v.data).toString("base64") }
      : v instanceof Uint8Array
        ? { type: "Buffer", data: Buffer.from(v).toString("base64") }
        : v;
  },
  reviver(_, v) {
    return v?.type === "Buffer" && typeof v.data === "string"
      ? Buffer.from(v.data, "base64")
      : v?.type === "Buffer" && Array.isArray(v.data)
        ? Buffer.from(v.data)
        : v;
  }
};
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

const WRAPPERS = [
  "ephemeralMessage",
  "viewOnceMessage",
  "documentWithCaptionMessage",
  "viewOnceMessageV2",
  "viewOnceMessageV2Extension",
  "editedMessage"
];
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
        [Object.keys(c.buttonsMessage).find(k => /Message$/.test(k) && c.buttonsMessage[k]) ||
        "conversation"]:
          c.buttonsMessage[
            Object.keys(c.buttonsMessage).find(k => /Message$/.test(k) && c.buttonsMessage[k])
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

export {
  DisconnectReason,
  Browsers,
  BufferJSON,
  delay,
  unixTimestampSeconds,
  generateMessageIDV2,
  generateMessageID,
  getDevice,
  normalizeMessageContent,
  extractMessageContent,
  getContentType,
  toBuffer,
  getAggregateVotesInPollMessage
};
