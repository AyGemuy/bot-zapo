// Perlengkapan bersama untuk builder modern (ButtonV3, LiveMessage, Quorum, Digest).
// Menjembatani nama API baileys pada lib/Builders dengan lapisan kirim bot-zapo.
import crypto from "node:crypto";

import * as wa from "@/client/wa/index.js";
import { bizNode } from "@/ui/a2ui.js";
import { newMsgId } from "@/client/msg-builder.js";

/** Tag atribusi builder (dipakai id korelasi log, tidak pernah masuk isi pesan). */
const BUILD_TAG = "bot-zapo";

/** Id korelasi untuk log: `LVM-bot-zapo-ab12cd`. */
function mintId(prefix = "BLD") {
  return `${prefix}-${BUILD_TAG}-${crypto.randomBytes(4).toString("hex")}`;
}

/** Dasar builder: judul, subjudul, isi, footer, contextInfo, muatan tambahan. */
class BaseBuilder {
  constructor() {
    this._title = "";
    this._subtitle = "";
    this._body = "";
    this._footer = "";
    this._contextInfo = {};
    this._extraPayload = {};
  }
  setTitle(title) {
    if (typeof title !== "string") throw new TypeError("Title must be a string");
    this._title = title;
    return this;
  }
  setSubtitle(subtitle) {
    if (typeof subtitle !== "string") throw new TypeError("Subtitle must be a string");
    this._subtitle = subtitle;
    return this;
  }
  setBody(body) {
    if (typeof body !== "string") throw new TypeError("Body must be a string");
    this._body = body;
    return this;
  }
  setFooter(footer) {
    if (typeof footer !== "string") throw new TypeError("Footer must be a string");
    this._footer = footer;
    return this;
  }
  setContextInfo(obj) {
    if (typeof obj !== "object" || obj === null || Array.isArray(obj))
      throw new TypeError("ContextInfo must be a plain object");
    this._contextInfo = obj;
    return this;
  }
  addPayload(obj) {
    if (typeof obj !== "object" || obj === null || Array.isArray(obj))
      throw new TypeError("Payload must be a plain object");
    Object.assign(this._extraPayload, obj);
    return this;
  }
}

/** Setara generateWAMessageFromContent: bungkus isi jadi pesan siap relay. */
function generateWAMessageFromContent(jid, message, options = {}) {
  // builder boleh membawa socket-nya sendiri; daftarkan bila bot belum punya klien aktif
  if (options.client && !wa.getClient?.()) {
    try {
      wa.setClient(options.client);
    } catch {}
  }
  return wa.buildMsg(jid, message, options);
}

/** Setara prepareWAMessageMedia: unggah media, kembalikan Proto.IMessage. */
function prepareWAMessageMedia(data, options = {}) {
  return wa.prepMedia(data, options);
}

/** Setara generateMessageIDV2. Butuh socket (dan jid) karena id bot-zapo diturunkan dari keduanya. */
function generateMessageIDV2(sock, jid) {
  if (typeof newMsgId === "function") {
    try {
      return newMsgId(sock, jid);
    } catch {}
  }
  return crypto.randomBytes(16).toString("hex").toUpperCase();
}

/** Setara getBizBinaryNode: node <biz> yang cocok dengan isi pesan. */
function getBizBinaryNode(message) {
  return bizNode(message);
}

/** Durasi ringkas: 950ms · 12s · 3m 05s · 1j 04m. */
function formatDuration(ms) {
  const n = Math.max(0, Number(ms) || 0);
  if (n < 1000) return `${Math.round(n)}ms`;
  const total = Math.floor(n / 1000);
  if (total < 60) return `${total}s`;
  const m = Math.floor(total / 60);
  const s = total % 60;
  if (m < 60) return `${m}m ${String(s).padStart(2, "0")}s`;
  const h = Math.floor(m / 60);
  return `${h}j ${String(m % 60).padStart(2, "0")}m`;
}

/** Bar progres teks: progressBar(3, 10) → ▰▰▰▱▱▱▱▱▱▱ 30% */
function progressBar(done, total, { size = 10, filled = "▰", empty = "▱", percent = true } = {}) {
  const t = Number(total) || 0;
  const d = Math.max(0, Math.min(Number(done) || 0, t || Number(done) || 0));
  const ratio = t > 0 ? d / t : 0;
  const full = Math.round(ratio * size);
  const bar = filled.repeat(full) + empty.repeat(Math.max(0, size - full));
  return percent ? `${bar} ${Math.round(ratio * 100)}%` : bar;
}

export {
  BUILD_TAG,
  mintId,
  BaseBuilder,
  generateWAMessageFromContent,
  prepareWAMessageMedia,
  generateMessageIDV2,
  getBizBinaryNode,
  formatDuration,
  progressBar
};
