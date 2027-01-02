import { plainCaps } from "@/ui/unicode.js";
import { canRich, toRich } from "@/ui/rich-reply.js";
import { cleanName, dropListedRows } from "@/ui/responsive.js";
import "@/ui/offer.js";
import "@/ui/button-format.js";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

import axios from "axios";
import chalk from "chalk";

import * as Wa from "@/client/wa/index.js";
import { app } from "@/core/state.js";
import { lazyRequire, sleep } from "@/helper/utils/util.js";
import * as vault from "@/db/vault.js";
import * as compress from "@/media/compress.js";
import * as brand from "@/ui/brand.js";
import { fmt } from "@/ui/gaya.js";
import * as buttonsMod from "@/ui/buttons.js";
import * as customMod from "@/core/custom.js";
import { compactCta, compactEnabled } from "@/ui/compact.js";
import { fitThumb, thumb } from "@/media/thumb.js";
import { UnifiedRich, sendUnified } from "@/client/unified.js";
import { relayRich } from "@/client/wa/rich-relay.js";
import * as ViewOnce from "@/client/viewonce.js";
import * as richMod from "@/ui/rich.js";
import * as loading from "@/ui/status.js";
import * as template from "@/ui/template.js";

import {
  A2UI,
  AIRich,
  Button,
  ButtonV2,
  Carousel as BuilderCarousel,
  MESSAGE_BUILDER_VERSION,
  Poll,
  richKit,
  sendA2UIWidget,
  Toolkit
} from "@/client/msg-builder.js";
import { SESSION } from "@/core/paths.js";

import { TtlMap } from "@/helper/ttlmap.js";
import { RT } from "@/core/runtime.js";
const Jimp = lazyRequire("jimp");
const {
  mkMsg,
  buildMsg,
  fwdContent,
  newId1,
  newId,
  dlContent,
  proto,
  sameUser,
  jidDecode,
  isJidGroup,
  jidNorm
} = Wa;
const WA_DEFAULT_EPHEMERAL = 7 * 24 * 60 * 60;

app.caches.lidToPhone ||= new Map();
app.caches.messages ||= new Map();
/** Pesan dari cache RAM, atau (setelah restart / cache habis) dari store persisten di disk. */
function cachedMsg(id) {
  if (!id) return undefined;
  const c = app.caches.messages?.get(id);
  if (c) return c;
  const p = app.getMessage?.(id);
  return p
    ? {
        rawMessage: p.message,
        message: p.message,
        msg: { key: p.key, message: p.message },
        sender: p.sender,
        timestamp: p.timestamp
      }
    : undefined;
}
app.caches.album ||= new Map();
const inFlightLidLookups = new TtlMap({ max: 2000, ttl: 60e3 });
Button.prototype.setHeader ||= function (title = "", subtitle = "") {
  this.setTitle(String(title || ""));
  this.setSubtitle(String(subtitle || ""));
  return this;
};
Button.prototype.setJid ||= function (jid) {
  this._jid = jid;
  return this;
};
Button.prototype.makeSections ||= function (title = "", highlight_label = "") {
  return this.makeSection(title, highlight_label);
};
Button.prototype.addList ||= function (title, sections = []) {
  this.addSelection(title);
  for (const sec of sections) {
    this.makeSection(sec.title ?? "", sec.highlight_label ?? "");
    for (const row of sec.rows ?? []) {
      this.makeRow(row.header ?? "", row.title ?? "", row.description ?? "", row.id ?? "");
    }
  }
  return this;
};
class CustomCarousel extends BuilderCarousel {
  constructor(client) {
    super(client);
    this._client = client;
    this._cards = [];
  }
  createCard() {
    return new Button(this._client);
  }
  addCard(cardOrBuilder) {
    if (typeof cardOrBuilder === "function") {
      const card = new Button(this._client);
      cardOrBuilder(card);
      this._cards.push(card);
    } else {
      this._cards.push(cardOrBuilder);
    }
    return this;
  }
  setCards(cards = []) {
    this._cards = [];
    for (const card of cards) this.addCard(card);
    return this;
  }
  async build(jid, options = {}) {
    const compiledCards = [];
    for (const c of this._cards) {
      if (c && typeof c.toCard === "function") {
        compiledCards.push(await c.toCard());
      } else {
        compiledCards.push(c);
      }
    }
    this._cards = compiledCards;
    return await buildMsg(
      jid,
      {
        ...this._extraPayload,
        interactiveMessage: {
          header: {
            hasMediaAttachment: false
          },
          body: {
            text: this._body
          },
          footer: {
            text: this._footer
          },
          contextInfo: this._contextInfo,
          carouselMessage: {
            cards: this._cards
          }
        }
      },
      {
        ...options
      }
    );
  }
  async send(jid, options = {}) {
    const msg = await this.build(jid, options);
    return await relayUi(this._client, msg.key.remoteJid, msg.message, {
      messageId: msg.key.id,
      additionalNodes: [
        {
          tag: "biz",
          attrs: {},
          content: [
            {
              tag: "interactive",
              attrs: {
                type: "native_flow",
                v: "1"
              },
              content: [
                {
                  tag: "native_flow",
                  attrs: {
                    v: "9",
                    name: "mixed"
                  }
                }
              ]
            }
          ]
        }
      ],
      ...options
    });
  }
  async run(jid, sockOrQuoted = null, options = {}) {
    const actualOptions =
      typeof sockOrQuoted === "object" && !sockOrQuoted?.relayMessage ? sockOrQuoted : options;
    return await this.send(jid, actualOptions);
  }
}
const CtaButtonBuilder = Button;
const CarouselCard = Button;
function decodeJid(jid = "") {
  if (!jid || typeof jid !== "string") return "";
  if (/:\d+@/gi.test(jid)) {
    const decode = jidDecode(jid) || {};
    return (decode.user && decode.server && `${decode.user}@${decode.server}`) || jid;
  }
  return jid;
}
function cleanId(id) {
  return id ? id.split("@")[0].split(":")[0] + "@" + (id.split("@")[1] || "s.whatsapp.net") : "";
}
function extractNum(id) {
  return id ? String(id).split("@")[0].split(":")[0].replaceAll(/\D/g, "") : "";
}
async function resolveLid(sock, lid, cache = app.caches.lidToPhone, timeoutMs = 5e3) {
  if (!sock || !lid)
    return {
      status: "skipped",
      jid: null
    };
  const cleanLid = decodeJid(lid);
  if (!cleanLid.endsWith("@lid")) {
    return {
      status: "skipped",
      jid: cleanLid
    };
  }
  if (cache?.has(cleanLid)) {
    return {
      status: "cached",
      jid: cache.get(cleanLid)
    };
  }
  if (sock.user) {
    const botLid = sock.user.lid ? decodeJid(sock.user.lid) : null;
    const botPn = sock.user.id ? decodeJid(sock.user.id) : null;
    if (botLid && botPn && cleanLid === botLid) {
      cache?.set(cleanLid, botPn);
      return {
        status: "resolved",
        jid: botPn
      };
    }
  }
  try {
    const lidMapping = sock.signalRepository?.lidMapping;
    if (lidMapping && typeof lidMapping.getPNForLID === "function") {
      const pn = await lidMapping.getPNForLID(cleanLid);
      if (pn && typeof pn === "string") {
        const resolved = pn.endsWith("@s.whatsapp.net") ? pn : `${pn}@s.whatsapp.net`;
        cache?.set(cleanLid, resolved);
        return {
          status: "resolved",
          jid: resolved
        };
      }
    }
  } catch {}
  const contacts = sock.contacts || sock.store?.contacts || {};
  for (const [jid, contact] of Object.entries(contacts)) {
    if (contact?.lid === cleanLid && jid.endsWith("@s.whatsapp.net")) {
      cache?.set(cleanLid, jid);
      return {
        status: "resolved",
        jid
      };
    }
  }
  if (inFlightLidLookups.has(cleanLid)) {
    try {
      const res = await inFlightLidLookups.get(cleanLid);
      return res;
    } catch {
      return {
        status: "error",
        jid: null
      };
    }
  }
  if (typeof sock.onWhatsApp !== "function") {
    return {
      status: "skipped",
      jid: null
    };
  }
  const lookupPromise = (async () => {
    let timer = null;
    try {
      const lookup = await Promise.race([
        sock.onWhatsApp(cleanLid),
        new Promise((_, reject) => {
          timer = setTimeout(() => reject(new Error("timeout")), timeoutMs);
        })
      ]);
      const hit = Array.isArray(lookup)
        ? lookup.find(item => item?.jid && item?.exists) || lookup[0]
        : null;
      if (hit?.jid) {
        const resolvedJid = decodeJid(hit.jid);
        cache?.set(cleanLid, resolvedJid);
        return {
          status: "resolved",
          jid: resolvedJid
        };
      }
      return {
        status: "empty",
        jid: null
      };
    } catch (e) {
      if (e?.message === "timeout") {
        return {
          status: "timeout",
          jid: null
        };
      }
      return {
        status: "error",
        jid: null
      };
    } finally {
      if (timer) clearTimeout(timer);
      inFlightLidLookups.delete(cleanLid);
    }
  })();
  inFlightLidLookups.set(cleanLid, lookupPromise);
  return await lookupPromise;
}
async function lidToPn(targetJid = "", sock = null, altJid = null, groupParticipants = []) {
  if (!targetJid && !altJid) return "";
  const rawTarget = String(targetJid || "").trim();
  const rawAlt = String(altJid || "").trim();
  if (
    rawAlt &&
    !rawAlt.endsWith("@lid") &&
    (rawAlt.endsWith("@s.whatsapp.net") || /^\d{6,}$/.test(rawAlt))
  ) {
    const res = decodeJid(rawAlt.endsWith("@s.whatsapp.net") ? rawAlt : `${rawAlt}@s.whatsapp.net`);
    if (rawTarget.endsWith("@lid")) app.caches.lidToPhone.set(rawTarget, res);
    return res;
  }
  const cleanTarget = decodeJid(rawTarget);
  if (!cleanTarget.endsWith("@lid")) return cleanTarget;
  if (app.caches.lidToPhone.has(cleanTarget)) return app.caches.lidToPhone.get(cleanTarget);
  if (sock?.user) {
    const botId = decodeJid(sock.user.id || sock.user.jid || "");
    const botLid = sock.user.lid ? decodeJid(sock.user.lid) : null;
    if (botLid && cleanTarget === botLid) {
      app.caches.lidToPhone.set(cleanTarget, botId);
      return botId;
    }
  }
  try {
    const lidMapping = sock?.signalRepository?.lidMapping;
    if (lidMapping && typeof lidMapping.getPNForLID === "function") {
      const pn = await lidMapping.getPNForLID(cleanTarget);
      if (pn && typeof pn === "string") {
        const res = decodeJid(pn.endsWith("@s.whatsapp.net") ? pn : `${pn}@s.whatsapp.net`);
        app.caches.lidToPhone.set(cleanTarget, res);
        return res;
      }
    }
  } catch {}
  if (Array.isArray(groupParticipants) && groupParticipants.length > 0) {
    const found = groupParticipants.find(
      p => decodeJid(p?.lid) === cleanTarget || decodeJid(p?.id) === cleanTarget
    );
    if (found) {
      if (found.phoneNumber) {
        const num = String(found.phoneNumber).replaceAll(/\D/g, "");
        if (num.length >= 6) {
          const res = `${num}@s.whatsapp.net`;
          app.caches.lidToPhone.set(cleanTarget, res);
          return res;
        }
      }
      if (found.id && !found.id.endsWith("@lid")) {
        const res = decodeJid(found.id);
        app.caches.lidToPhone.set(cleanTarget, res);
        return res;
      }
      if (found.jid && !found.jid.endsWith("@lid")) {
        const res = decodeJid(found.jid);
        app.caches.lidToPhone.set(cleanTarget, res);
        return res;
      }
    }
  }
  const allGroups = sock?.chats || sock?.store?.chats || sock?.store?.groupMetadata || {};
  for (const group of Object.values(allGroups)) {
    const ptcps = group?.participants || group?.groupMetadata?.participants || [];
    if (!Array.isArray(ptcps)) continue;
    for (const p of ptcps) {
      if (decodeJid(p?.lid) === cleanTarget || decodeJid(p?.id) === cleanTarget) {
        if (p.phoneNumber) {
          const num = String(p.phoneNumber).replaceAll(/\D/g, "");
          if (num.length >= 6) {
            const res = `${num}@s.whatsapp.net`;
            app.caches.lidToPhone.set(cleanTarget, res);
            return res;
          }
        }
        if (p.id && !p.id.endsWith("@lid")) {
          const res = decodeJid(p.id);
          app.caches.lidToPhone.set(cleanTarget, res);
          return res;
        }
      }
    }
  }
  const contacts = sock?.contacts || sock?.store?.contacts || {};
  for (const [jid, contact] of Object.entries(contacts)) {
    if (contact?.lid && decodeJid(contact.lid) === cleanTarget && jid.endsWith("@s.whatsapp.net")) {
      const res = decodeJid(jid);
      app.caches.lidToPhone.set(cleanTarget, res);
      return res;
    }
    if (contact?.id && decodeJid(contact.id) === cleanTarget && contact?.phoneJid) {
      const res = decodeJid(contact.phoneJid);
      app.caches.lidToPhone.set(cleanTarget, res);
      return res;
    }
  }
  const dbUsers = app.db?.user ?? {};
  for (const [dbJid, u] of Object.entries(dbUsers)) {
    if (
      dbJid.endsWith("@s.whatsapp.net") &&
      (u?.lid === cleanTarget || u?.userLid === cleanTarget)
    ) {
      app.caches.lidToPhone.set(cleanTarget, dbJid);
      return dbJid;
    }
  }
  if (sock && typeof resolveLid === "function") {
    const pro = await resolveLid(sock, cleanTarget);
    if (pro.jid) return pro.jid;
  }
  return cleanTarget;
}
function lidToJid(targetJid = "", sock = null, altJid = null, groupParticipants = []) {
  if (!targetJid && !altJid) return "";
  const rawTarget = String(targetJid || "").trim();
  const rawAlt = String(altJid || "").trim();
  if (
    rawAlt &&
    !rawAlt.endsWith("@lid") &&
    (rawAlt.endsWith("@s.whatsapp.net") || /^\d{6,}$/.test(rawAlt))
  ) {
    return decodeJid(rawAlt.endsWith("@s.whatsapp.net") ? rawAlt : `${rawAlt}@s.whatsapp.net`);
  }
  const cleanTarget = decodeJid(rawTarget);
  if (!cleanTarget.endsWith("@lid")) return cleanTarget;
  if (app.caches.lidToPhone?.has(cleanTarget)) return app.caches.lidToPhone.get(cleanTarget);
  return cleanTarget;
}
async function resizeImage(input, width = 300, height = 220, mime = "image/jpeg", fit = "stretch") {
  if (!input) return null;
  let buffer = null;
  try {
    if (Buffer.isBuffer(input)) {
      buffer = input;
    } else if (typeof input === "string") {
      const cleanInput = input.trim();
      if (/^https?:\/\//i.test(cleanInput)) {
        const res = await axios.get(cleanInput, {
          responseType: "arraybuffer",
          timeout: 12e3,
          headers: {
            "User-Agent": "Mozilla/5.0"
          }
        });
        buffer = Buffer.from(res.data);
      } else if (cleanInput.startsWith("data:") || cleanInput.length > 100) {
        buffer = Buffer.from(cleanInput.replace(/^data:image\/[a-z]+;base64,/, ""), "base64");
      }
    }
    return Buffer.isBuffer(buffer) ? await thumb(buffer, width, height, { fit, mime }) : buffer;
  } catch {
    return buffer || input;
  }
}
async function thumbs(obj, depth = 0) {
  if (!obj || typeof obj !== "object" || depth > 8) return obj;
  async function toThumb(target, w = 480, h = 320, fit = "stretch") {
    if (!target) return null;
    if (Buffer.isBuffer(target) && target._isResized) return target;
    const res = await resizeImage(target, w, h, "image/jpeg", fit);
    if (res && Buffer.isBuffer(res)) {
      res._isResized = true;
      return res;
    }
    return res;
  }
  if (obj.externalAdReply) {
    const ad = obj.externalAdReply;
    const targetThumb = ad.jpegThumbnail || ad.thumbnail || ad.thumbnailUrl || ad.image;
    if (targetThumb) {
      const resized = await toThumb(targetThumb);
      if (resized) {
        ad.jpegThumbnail = resized;
        ad.thumbnail = resized;
        delete ad.thumbnailUrl;
        delete ad.image;
      }
    }
  }
  if (
    obj.locationMessage ||
    (obj.degreesLatitude !== undefined && obj.degreesLongitude !== undefined)
  ) {
    const loc = obj.locationMessage || obj;
    const targetThumb =
      loc.jpegThumbnail || loc.thumbnail || loc.image || loc.thumb || loc.thumbnailUrl;
    if (targetThumb) {
      const raw = await toThumb(targetThumb, 480, 480, "cover");
      const resized = raw ? await fitThumb(raw, RT.locationThumb, RT.locationThumbMaxKB) : raw;
      if (resized) {
        loc.jpegThumbnail = resized;
        delete loc.thumbnail;
        delete loc.image;
        delete loc.thumb;
        delete loc.thumbnailUrl;
      }
    }
  }
  for (const [, node] of Wa.mediaEntries(obj)) {
    const target = node.jpegThumbnail || node.thumbnail;
    if (target) {
      const resized = await toThumb(target);
      if (resized) {
        node.jpegThumbnail = resized;
        delete node.thumbnail;
      }
    }
  }
  if (obj.jpegThumbnail) obj.jpegThumbnail = await toThumb(obj.jpegThumbnail);
  if (obj.thumbnail) {
    const resized = await toThumb(obj.thumbnail);
    if (resized) {
      obj.jpegThumbnail = resized;
      delete obj.thumbnail;
    }
  }
  if (Array.isArray(obj.cards)) {
    for (const card of obj.cards) {
      await thumbs(card, depth + 1);
    }
  }
  for (const key of Object.keys(obj)) {
    if (typeof obj[key] === "object" && obj[key] !== null && !Buffer.isBuffer(obj[key])) {
      await thumbs(obj[key], depth + 1);
    }
  }
  return obj;
}
/** satu kiriman logis = satu id pesan: kirim ulang/fallback setelah timeout tidak jadi pesan ganda di penerima */
function oneId(options = {}) {
  return options.messageId ? options : { ...options, messageId: newId1() };
}
async function relayUi(sock, jid, message, options = {}, retries = 2) {
  options = oneId(options);
  const targetJid = decodeJid(jid);
  try {
    let msgPayload = message;
    if (msgPayload?.message) {
      msgPayload = msgPayload.message;
    }
    const hasBloks = Boolean(
      msgPayload?.bloksWidget ||
      msgPayload?.interactiveMessage?.bloksWidget ||
      msgPayload?.viewOnceMessage?.message?.interactiveMessage?.bloksWidget
    );
    const isInteractive = Boolean(
      hasBloks ||
      msgPayload?.interactiveMessage ||
      msgPayload?.viewOnceMessage?.message?.interactiveMessage ||
      msgPayload?.carouselMessage ||
      msgPayload?.interactiveMessage?.carouselMessage
    );
    if (msgPayload?.bloksWidget && !msgPayload.interactiveMessage) {
      msgPayload = {
        interactiveMessage: {
          header: {
            hasMediaAttachment: false
          },
          body: {
            text: options.text || options.body || ""
          },
          bloksWidget: msgPayload.bloksWidget,
          contextInfo: options.contextInfo ?? {}
        }
      };
    }
    const needsViewOnce = Boolean(
      options.viewOnce !== false &&
      isInteractive &&
      !msgPayload.viewOnceMessage &&
      !msgPayload.viewOnceMessageV2
    );
    let finalMessage = msgPayload;
    if (needsViewOnce) {
      finalMessage = {
        viewOnceMessage: {
          message: {
            messageContextInfo: {
              deviceListMetadata: {},
              deviceListMetadataVersion: 2
            },
            ...msgPayload
          }
        }
      };
    }
    const duration = options.duration ?? options.afterReadDuration;
    if (duration && finalMessage && typeof finalMessage === "object") {
      function injectDuration(obj) {
        if (!obj || typeof obj !== "object") return;
        if (obj.contextInfo) {
          obj.contextInfo.expiration = 0;
          obj.contextInfo.ephemeralSettingTimestamp = Date.now();
          obj.contextInfo.disappearingMode = {
            initiator: 0,
            trigger: 1
          };
          obj.contextInfo.afterReadDuration = Number(duration);
        }
        for (const k of Object.keys(obj)) {
          if (typeof obj[k] === "object" && obj[k] !== null && !Buffer.isBuffer(obj[k])) {
            injectDuration(obj[k]);
          }
        }
      }
      injectDuration(finalMessage);
    }
    const messageId = options.messageId || (typeof newId1 === "function" ? newId1() : undefined);
    const defaultBizNodes = [
      {
        tag: "biz",
        attrs: {},
        content: [
          {
            tag: "interactive",
            attrs: {
              type: "native_flow",
              v: "1"
            },
            content: [
              {
                tag: "native_flow",
                attrs: {
                  v: "9",
                  name: "mixed"
                }
              }
            ]
          }
        ]
      }
    ];
    // relay + edit susulan untuk rich/bloks lewat implementasi bersama
    await relayRich(
      sock,
      targetJid,
      { key: { remoteJid: targetJid, fromMe: true, id: messageId }, message: finalMessage },
      {
        ...options,
        additionalNodes: options.additionalNodes || (isInteractive ? defaultBizNodes : undefined)
      }
    );
    const result = messageId;
    return result;
  } catch (err) {
    const errorMsg = String(err?.message ?? "").toLowerCase();
    const statusCode = err?.output?.statusCode || err?.status;
    if (
      retries > 0 &&
      (statusCode === 428 ||
        statusCode === 499 ||
        statusCode === 515 ||
        errorMsg.includes("closed") ||
        errorMsg.includes("precondition"))
    ) {
      await sleep(500);
      return await relayUi(sock, targetJid, message, options, retries - 1);
    }
    throw err;
  }
}
async function sendSafe(sock, jid, content, options = {}, retries = 2) {
  options = oneId(options);
  const targetJid = decodeJid(jid);
  try {
    if (typeof content === "string")
      content = {
        text: content
      };
    if (!content || typeof content !== "object") return null;
    // Kompresi otomatis tanpa turun kualitas (pengaturan: .compress auto …); lewati dengan { noCompress: true }
    if (!content.noCompress && !options.noCompress) {
      const c = { ...content };
      if (Buffer.isBuffer(c.image)) c.image = await compress.autoCompress("image", c.image);
      if (Buffer.isBuffer(c.video)) c.video = await compress.autoCompress("video", c.video);
      if (Buffer.isBuffer(c.audio) && !c.ptt && !/wav|flac|aiff/i.test(c.mimetype ?? ""))
        c.audio = await compress.autoCompress("audio", c.audio);
      content = c;
    }
    const isImagePoll = Boolean(
      content?.poll &&
      Array.isArray(content.poll.values) &&
      content.poll.values.some(v => v && typeof v === "object" && (v.image || v.imageMessage))
    );
    if (isImagePoll && typeof sock.sendImagePoll === "function") {
      return await sock.sendImagePoll(targetJid, content.poll, options);
    }
    if (
      content.album ||
      content.albumMessage ||
      (Array.isArray(content.images) && content.images.length > 1)
    ) {
      if (typeof sock.album === "function") {
        return await sock.album(targetJid, content.images || content.album, options);
      }
    }
    const isImage = Boolean(content.image || content.imageMessage);
    const isVideo = Boolean(content.video || content.videoMessage);
    if (isImage || isVideo) {
      const wantsNone = content.music === false || options.music === false;
      const autoMusic =
        isVideo &&
        !wantsNone &&
        autoMusicOn() &&
        !content.gifPlayback &&
        !content.ptv &&
        !content.viewOnce &&
        !options.viewOnce &&
        !content.annotations &&
        !options.annotations &&
        !content.videoMessage;
      const musicData =
        (wantsNone
          ? null
          : content.music || options.music || content.musicSidecar || options.musicSidecar) ||
        (autoMusic ? {} : null);
      // anotasi musik hanya bila diminta (sebelumnya null → crash pada setiap kirim gambar/video biasa)
      const targetAnnotations =
        content.annotations ||
        options.annotations ||
        (musicData ? [musicNote(typeof musicData === "object" ? musicData : {})] : null);
      if (targetAnnotations) {
        content.annotations = targetAnnotations;
        options.annotations = targetAnnotations;
      }
      if (content.imageMessage && targetAnnotations)
        content.imageMessage.annotations = targetAnnotations;
      if (content.videoMessage && targetAnnotations)
        content.videoMessage.annotations = targetAnnotations;
      const rawSidecar =
        content.musicSidecar || options.musicSidecar || musicData?.sidecar || musicData?.audio;
      const sidecarBuffer = sidecarOf(rawSidecar);
      content.musicSidecar = sidecarBuffer;
      options.musicSidecar = sidecarBuffer;
      if (content.imageMessage) content.imageMessage.musicSidecar = sidecarBuffer;
      if (content.videoMessage) content.videoMessage.musicSidecar = sidecarBuffer;
    }
    const isSticker = Boolean(content.sticker || content.stickerMessage);
    if (isSticker) {
      content.isAiSticker = true;
      options.isAiSticker = true;
      if (content.stickerMessage) content.stickerMessage.isAiSticker = true;
    }
    await thumbs(content);
    if (options && typeof options === "object") await thumbs(options);
    const rawText = String(
      content?.text ||
        content?.caption ||
        content?.conversation ||
        content?.image?.caption ||
        content?.video?.caption ||
        content?.document?.caption ||
        content?.extendedTextMessage?.text ||
        ""
    );
    const parsedTextMentions = typeof parseMention === "function" ? parseMention(rawText) : [];
    const rawMentions = [
      ...(Array.isArray(options.mentions) ? options.mentions : []),
      ...(Array.isArray(options.mentionedJid) ? options.mentionedJid : []),
      ...(Array.isArray(options.contextInfo?.mentionedJid) ? options.contextInfo.mentionedJid : []),
      ...(Array.isArray(content?.mentions) ? content.mentions : []),
      ...(Array.isArray(content?.mentionedJid) ? content.mentionedJid : []),
      ...(Array.isArray(content?.contextInfo?.mentionedJid)
        ? content.contextInfo.mentionedJid
        : []),
      ...parsedTextMentions
    ].filter(Boolean);
    const finalMentions = [
      ...new Set(
        rawMentions
          .map(item => {
            let clean = decodeJid(String(item).trim());
            if (clean.endsWith("@lid")) {
              if (typeof lidToPn === "function") clean = lidToPn(clean, sock);
              else if (app.caches.lidToPhone?.has(clean)) clean = app.caches.lidToPhone.get(clean);
            }
            if (clean.endsWith("@s.whatsapp.net") || clean.endsWith("@lid")) return clean;
            const num = clean.replaceAll(/\D/g, "");
            return num.length >= 7 ? `${num}@s.whatsapp.net` : null;
          })
          .filter(Boolean)
      )
    ];
    const isControl =
      content &&
      typeof content === "object" &&
      Object.keys(content).some(k => NON_CONTENT_KEYS.has(k));
    if (!isControl && content && typeof content === "object") {
      const botCfg = app.config ?? {};
      const botUtils = botCfg.utils ?? {};
      const brandOpts = brand.brandSettings();
      if (brandOpts.title) {
        if (content.title === undefined && botUtils.title) content.title = botUtils.title;
        if (content.subtitle === undefined && botUtils.subtitle)
          content.subtitle = botUtils.subtitle;
      }
      if (
        brandOpts.footer &&
        content.footer === undefined &&
        (botUtils.footer || botCfg.footer || botCfg.watermark)
      ) {
        content.footer = botUtils.footer || botCfg.footer || botCfg.watermark;
      }
      const customButtons =
        content.interactiveButtons ||
        options.interactiveButtons ||
        botUtils.interactiveButtons ||
        null;
      if (customButtons && Array.isArray(customButtons) && customButtons.length > 0) {
        content.interactiveButtons = customButtons;
      }
      content.contextInfo = {
        ...brand.stripBrand(botUtils.contextInfo ?? {}),
        ...(content.contextInfo ?? {}),
        ...(options.contextInfo ?? {}),
        mentionedJid: finalMentions
      };
      content.mentions = finalMentions;
      options.mentions = finalMentions;
      const interactiveKeys = [
        "interactiveMessage",
        "buttonsMessage",
        "templateMessage",
        "listMessage"
      ];
      for (const key of interactiveKeys) {
        if (content[key] && typeof content[key] === "object") {
          content[key].contextInfo = {
            ...(content[key].contextInfo ?? {}),
            ...content.contextInfo,
            mentionedJid: finalMentions
          };
        }
      }
      const duration =
        options.duration ??
        options.afterReadDuration ??
        content.duration ??
        content.afterReadDuration;
      if (duration) {
        Object.assign(content.contextInfo, {
          expiration: 0,
          ephemeralSettingTimestamp: Date.now(),
          disappearingMode: {
            initiator: 0,
            trigger: 1
          },
          afterReadDuration: Number(duration)
        });
        if (content.text && content.previewType === undefined) {
          content.previewType = 0;
        }
      }
    } else if (finalMentions.length > 0 && content && typeof content === "object") {
      content.mentions = finalMentions;
      options.mentions = finalMentions;
      content.contextInfo = {
        ...(content.contextInfo ?? {}),
        mentionedJid: finalMentions
      };
    }
    if (finalMentions.length > 0) {
      options.mentions = finalMentions;
      options.contextInfo ||= {};
      options.contextInfo.mentionedJid = finalMentions;
    }
    if (options.quoted && typeof options.quoted === "object") {
      let q = options.quoted;
      if (!q.message || typeof q.message !== "object" || Object.keys(q.message).length === 0) {
        q = {
          key: q.key || {
            remoteJid: targetJid,
            id: "3EB0" + crypto.randomBytes(8).toString("hex")
          },
          message: {
            conversation: q.text || q.body || " "
          },
          messageTimestamp: Math.floor(Date.now() / 1e3)
        };
      }
      options.quoted = cleanQuoted(q, targetJid);
    }
    const isInteractiveContent = Boolean(
      content.interactiveMessage ||
      content.bloksWidget ||
      content.carouselMessage ||
      content.cards ||
      content.a2uiMessage ||
      content.interactiveButtons ||
      content.inapp ||
      options.inapp ||
      (content.viewOnceMessage && content.viewOnceMessage.message?.interactiveMessage)
    );
    if (isInteractiveContent) {
      let interactivePayload = null;
      const inapp = content.inapp || options.inapp;
      if ((content.interactiveButtons || inapp) && !content.interactiveMessage) {
        const btnBuilder = new Button(sock);
        if (content.text || content.caption) btnBuilder.setBody(content.text || content.caption);
        if (content.footer) btnBuilder.setFooter(content.footer);
        if (content.title) btnBuilder.setTitle(content.title);
        if (content.subtitle) btnBuilder.setSubtitle(content.subtitle);
        if (content.image) btnBuilder.setImage(content.image);
        if (content.video) btnBuilder.setVideo(content.video);
        if (content.document) btnBuilder.setDocument(content.document);
        if (content.contextInfo) btnBuilder.setContextInfo(content.contextInfo);
        if (content.interactiveButtons) applyButtons(btnBuilder, content.interactiveButtons);
        if (inapp) btnBuilder.addInApp(inapp === true ? {} : inapp);
        return await btnBuilder.send(targetJid, {
          quoted: options.quoted,
          ...options
        });
      }
      if (content.bloksWidget && !content.interactiveMessage) {
        interactivePayload = {
          interactiveMessage: {
            header: {
              hasMediaAttachment: false
            },
            body: {
              text: content.text || content.caption || ""
            },
            bloksWidget: content.bloksWidget,
            contextInfo: content.contextInfo || options.contextInfo || {}
          }
        };
      } else {
        interactivePayload = content;
      }
      const generated = await buildMsg(targetJid, interactivePayload, {
        userJid: sock.user?.id ? decodeJid(sock.user.id) : sock.user?.jid,
        quoted: options.quoted,
        ephemeralExpiration: options.ephemeralExpiration || WA_DEFAULT_EPHEMERAL,
        ...options
      });
      return await relayUi(sock, targetJid, generated.message, {
        messageId: generated.key.id,
        ...options
      });
    }
    return await sock.sendMessage(targetJid, content, options);
  } catch (err) {
    const statusCode = err?.output?.statusCode || err?.status;
    const errorText = String(err?.message ?? "").toLowerCase();
    const isStaleSession =
      statusCode === 479 ||
      errorText.includes("479") ||
      errorText.includes("stale") ||
      errorText.includes("malformed") ||
      errorText.includes("session");
    if (isStaleSession && targetJid.endsWith("@g.us") && retries > 0) {
      console.log(
        chalk.yellow(
          `[AUTO-RECOVERY] Error 479 terdeteksi di ${targetJid}. Memperbaiki sesi & kirim ulang...`
        )
      );
      await fixSession(sock, targetJid);
      await sleep(500);
      return await sendSafe(sock, targetJid, content, options, retries - 1);
    }
    if (
      retries > 0 &&
      (statusCode === 428 ||
        statusCode === 499 ||
        statusCode === 515 ||
        errorText.includes("precondition") ||
        errorText.includes("closed") ||
        errorText.includes("timed out"))
    ) {
      await sleep(500);
      return await sendSafe(sock, targetJid, content, options, retries - 1);
    }
    throw err;
  }
}
function cleanQuoted(quoted, targetJid) {
  if (!quoted || !quoted.key) return quoted;
  if (quoted.__fake || quoted.key.remoteJid === "status@broadcast") return quoted;
  const isTargetGroup = String(targetJid).endsWith("@g.us");
  let participant = quoted.key.participant || quoted.participant;
  if (participant?.endsWith("@lid")) {
    const lidNum = participant.split("@")[0].split(":")[0];
    const cachedNum = app.caches.lidToPhone?.get(lidNum);
    if (cachedNum) participant = `${cachedNum}@s.whatsapp.net`;
  }
  const sanitized = {
    ...quoted,
    key: {
      ...quoted.key,
      remoteJid: targetJid,
      participant: isTargetGroup ? participant : undefined
    }
  };
  if (!isTargetGroup) {
    delete sanitized.key.participant;
    delete sanitized.key.participantAlt;
    delete sanitized.key.remoteJidAlt;
  }
  return sanitized;
}
async function fixSession(sock, groupJid) {
  try {
    const cleanId = decodeJid(groupJid);
    if (!cleanId.endsWith("@g.us")) return;
    const cleanNumId = cleanId.split("@")[0].replaceAll(/\D/g, "");
    if (app.caches.group) app.caches.group.delete(cleanId);
    if (app.jadibot.groupCache) app.jadibot.groupCache.delete(cleanId);
    if (app.caches.authKeys) {
      const stores =
        typeof app.caches.authKeys === "object" ? Object.values(app.caches.authKeys) : [];
      for (const st of stores) {
        if (st && typeof st === "object") {
          for (const key in st) {
            if (key.includes(cleanNumId)) delete st[key];
          }
        }
      }
    }
    const sessionDir = SESSION;
    if (fs.existsSync(sessionDir)) {
      const badFiles = fs
        .readdirSync(sessionDir)
        .filter(f => /^(sender-key|session|pre-key)-/.test(f) && f.includes(cleanNumId)); // hanya sisa file sesi lama; file zapo tidak pernah cocok
      for (const f of badFiles) {
        try {
          fs.unlinkSync(path.join(sessionDir, f));
        } catch {}
      }
    }
    if (typeof sock?.groupMetadata === "function") {
      const freshMeta = await Promise.race([
        sock.groupMetadata(cleanId).catch(() => null),
        new Promise(r => setTimeout(() => r(null), 1500))
      ]);
      if (freshMeta && app.caches.group) {
        app.caches.group.set(cleanId, {
          data: freshMeta,
          time: Date.now()
        });
      }
    }
  } catch {}
}
const NON_CONTENT_KEYS = new Set([
  "delete",
  "react",
  "edit",
  "pin",
  "poll",
  "pollUpdate",
  "protocolMessage",
  "senderKeyDistributionMessage",
  "forward",
  "groupStatus",
  "statusMentionMessage",
  "pollResult"
]);

/** Anotasi musik (chip "♪ judul • artis" di video/gambar). Bentuk proto: embeddedContent.embeddedMusic + embeddedAction. */
function musicNote(music = {}) {
  const title = String(music.title || "Original Audio");
  const author = String(music.author || music.artist || app.config?.name || "Meta AI");
  const songId = String(music.songId || music.id || Math.floor(1e5 + Math.random() * 9e5));
  return {
    polygonVertices: [],
    embeddedContent: {
      embeddedMusic: {
        musicContentMediaId: String(music.mediaId || songId),
        songId,
        author,
        title,
        artistAttribution: author,
        isExplicit: Boolean(music.isExplicit || false),
        ...(music.artworkDirectPath ? { artworkDirectPath: music.artworkDirectPath } : {})
      }
    },
    embeddedAction: true
  };
}
// anotasi musik otomatis pada video biasa (bukan gif/ptv/sekali-lihat); matikan: opsi `music:false`, config utils.musicNote=false, env MUSIC_NOTE=0
const autoMusicOn = () => app.config?.utils?.musicNote !== false && RT.musicNote;

function sidecarOf(sidecarInput) {
  if (Buffer.isBuffer(sidecarInput)) return sidecarInput;
  if (typeof sidecarInput === "string") {
    try {
      return Buffer.from(sidecarInput, "base64");
    } catch {}
  }
  return crypto.randomBytes(32);
}
const PROTOCOL_KEYS = new Set([
  "messageContextInfo",
  "senderKeyDistributionMessage",
  "contextInfo",
  "botMetadata",
  "key"
]);
function unwrapMessage(msg) {
  if (!msg || typeof msg !== "object") return msg;
  let cur = msg;
  let guard = 0;
  while (cur && typeof cur === "object" && guard < 25) {
    guard++;
    if (cur.message && typeof cur.message === "object") {
      cur = cur.message;
      continue;
    }
    if (cur.rawMessage && typeof cur.rawMessage === "object") {
      cur = cur.rawMessage;
      continue;
    }
    if (cur.fakeObj?.message) {
      cur = cur.fakeObj.message;
      continue;
    }
    if (cur.protocolMessage?.editedMessage) {
      cur = cur.protocolMessage.editedMessage;
      continue;
    }
    if (cur.editedMessage) {
      cur = cur.editedMessage.message || cur.editedMessage;
      continue;
    }
    if (cur.botForwardedMessage?.message) {
      cur = cur.botForwardedMessage.message;
      continue;
    }
    const wk = Wa.wrapperKey(cur); // ephemeral / viewOnce* / documentWithCaption / botForwarded / groupMentioned / … otomatis
    if (wk) {
      cur = cur[wk].message;
      continue;
    }
    if (cur.templateMessage && typeof cur.templateMessage === "object") {
      const tplKey = Object.keys(cur.templateMessage).find(k =>
        k.toLowerCase().includes("template")
      );
      cur = tplKey ? cur.templateMessage[tplKey] : cur.templateMessage;
      continue;
    }
    if (cur.verticalAlbumMessage && typeof cur.verticalAlbumMessage === "object") {
      cur = cur.verticalAlbumMessage;
      continue;
    }
    if (cur.a2uiMessage && typeof cur.a2uiMessage === "object") {
      cur = cur.a2uiMessage;
      continue;
    }
    const interactive = cur.interactiveMessage || cur.interactiveResponseMessage;
    if (interactive?.header && typeof interactive.header === "object") {
      const hasContent = Boolean(
        interactive.body?.text ||
        interactive.nativeFlowMessage ||
        interactive.nativeFlowResponseMessage
      );
      if (!hasContent) {
        const mediaKey = Object.keys(interactive.header).find(k => k.endsWith("Message"));
        if (mediaKey) {
          cur = interactive.header;
          continue;
        }
      }
    }
    const wrapperKey = Object.keys(cur).find(
      k => !PROTOCOL_KEYS.has(k) && cur[k] && typeof cur[k] === "object" && cur[k].message
    );
    if (wrapperKey) {
      cur = cur[wrapperKey].message;
      continue;
    }
    break;
  }
  return cur;
}
function payloadOfMsg(m) {
  if (!m)
    return {
      mtype: "conversation",
      msg: {
        text: ""
      }
    };
  if (typeof m === "string")
    return {
      mtype: "conversation",
      msg: {
        text: m
      }
    };
  const unwrapped = unwrapMessage(m) || m;
  if (typeof unwrapped === "string")
    return {
      mtype: "conversation",
      msg: {
        text: unwrapped
      }
    };
  const header =
    unwrapped?.interactiveMessage?.header ||
    unwrapped?.header ||
    unwrapped?.interactiveResponseMessage?.header;
  if (header && typeof header === "object") {
    const mediaKey = Object.keys(header).find(k => k.endsWith("Message") && header[k]);
    if (mediaKey)
      return {
        mtype: mediaKey,
        msg: header[mediaKey]
      };
  }
  const keys = Object.keys(unwrapped).filter(k => !PROTOCOL_KEYS.has(k) && unwrapped[k] != null);
  const mtype =
    keys.find(k => k.endsWith("Message")) ||
    keys.find(k => ["album", "conversation", "text", "pollCreationMessage"].includes(k)) ||
    keys[0] ||
    "conversation";
  let payload = unwrapped[mtype] ?? unwrapped;
  if (typeof payload === "string") {
    payload = {
      text: payload,
      conversation: payload
    };
  }
  return {
    mtype,
    msg: payload
  };
}
function msgText(message) {
  if (!message) return "";
  const m = unwrapMessage(message) || message;
  if (typeof m === "string") return m.trim();
  if (typeof m.conversation === "string" && m.conversation.trim()) return m.conversation.trim();
  if (typeof m.text === "string" && m.text.trim()) return m.text.trim();
  if (typeof m.caption === "string" && m.caption.trim()) return m.caption.trim();
  if (m.extendedTextMessage?.text) return m.extendedTextMessage.text.trim();
  if (m.imageMessage?.caption) return m.imageMessage.caption.trim();
  if (m.videoMessage?.caption) return m.videoMessage.caption.trim();
  if (m.documentMessage?.caption) return m.documentMessage.caption.trim();
  const interactive = m.interactiveResponseMessage || m.interactiveMessage || m;
  const nativeFlow = interactive?.nativeFlowResponseMessage || m.nativeFlowResponseMessage;
  if (nativeFlow?.paramsJson) {
    try {
      const params =
        typeof nativeFlow.paramsJson === "string"
          ? JSON.parse(nativeFlow.paramsJson)
          : nativeFlow.paramsJson;
      const res = firstOf(params, REPLY_ID_KEYS) || firstOf(params, REPLY_LABEL_KEYS) || "";
      if (res) return String(res).trim();
    } catch {}
  }
  if (m.buttonsResponseMessage?.selectedButtonId)
    return m.buttonsResponseMessage.selectedButtonId.trim();
  if (m.buttonsResponseMessage?.selectedDisplayText)
    return m.buttonsResponseMessage.selectedDisplayText.trim();
  if (m.templateButtonReplyMessage?.selectedId)
    return m.templateButtonReplyMessage.selectedId.trim();
  if (m.templateButtonReplyMessage?.selectedDisplayText)
    return m.templateButtonReplyMessage.selectedDisplayText.trim();
  if (m.listResponseMessage?.singleSelectReply?.selectedRowId) {
    return m.listResponseMessage.singleSelectReply.selectedRowId.trim();
  }
  const responseKeys = Object.keys(m).filter(
    k => k.endsWith("ResponseMessage") || k.endsWith("ReplyMessage")
  );
  for (const rk of responseKeys) {
    const obj = m[rk];
    if (obj) {
      const val =
        obj.selectedButtonId ||
        obj.selectedDisplayText ||
        obj.selectedId ||
        obj.singleSelectReply?.selectedRowId ||
        obj.singleSelectReply?.title;
      if (val) return String(val).trim();
    }
  }
  if (m.pollCreationMessage || m.pollCreationMessageV2 || m.pollCreationMessageV3) {
    const poll = m.pollCreationMessage || m.pollCreationMessageV2 || m.pollCreationMessageV3;
    if (poll?.name) return poll.name.trim();
  }
  if (m.eventMessage?.name) {
    return `${m.eventMessage.name}${m.eventMessage.description ? `\n${m.eventMessage.description}` : ""}`.trim();
  }
  if (m.locationMessage) {
    return (m.locationMessage.name || m.locationMessage.address || "").trim();
  }
  if (m.contactMessage?.displayName) {
    return m.contactMessage.displayName.trim();
  }
  // tipe pesan zapo-js lain (proto Message): kontak jamak, lokasi live, undangan grup/channel, produk, order, PTV, stiker pack
  if (m.contactsArrayMessage?.displayName) return String(m.contactsArrayMessage.displayName).trim();
  if (m.liveLocationMessage?.caption) return String(m.liveLocationMessage.caption).trim();
  if (m.groupInviteMessage) {
    const g = m.groupInviteMessage;
    return String(g.caption || g.groupName || "").trim();
  }
  if (m.newsletterAdminInviteMessage) {
    const n = m.newsletterAdminInviteMessage;
    return String(n.caption || n.newsletterName || "").trim();
  }
  if (m.productMessage?.product?.title) return String(m.productMessage.product.title).trim();
  if (m.orderMessage) return String(m.orderMessage.message || m.orderMessage.orderTitle || "").trim();
  if (m.ptvMessage?.caption) return String(m.ptvMessage.caption).trim();
  if (m.stickerPackMessage?.name) return String(m.stickerPackMessage.name).trim();
  if (interactive?.body?.text) return interactive.body.text.trim();
  if (interactive?.header?.title) return interactive.header.title.trim();
  const { msg } = payloadOfMsg(m);
  if (msg && typeof msg === "object") {
    if (typeof msg.text === "string" && msg.text.trim()) return msg.text.trim();
    if (typeof msg.caption === "string" && msg.caption.trim()) return msg.caption.trim();
    if (typeof msg.conversation === "string" && msg.conversation.trim())
      return msg.conversation.trim();
    if (typeof msg.selectedDisplayText === "string" && msg.selectedDisplayText.trim())
      return msg.selectedDisplayText.trim();
    if (typeof msg.name === "string" && msg.name.trim()) return msg.name.trim();
    if (typeof msg.title === "string" && msg.title.trim()) return msg.title.trim();
    if (typeof msg.description === "string" && msg.description.trim())
      return msg.description.trim();
    if (typeof msg.displayName === "string" && msg.displayName.trim())
      return msg.displayName.trim();
    if (typeof msg.body?.text === "string" && msg.body.text.trim()) return msg.body.text.trim();
  }
  return "";
}

// Kunci id/label yang dikenal pada params native flow (quick_reply, single_select, dsb.), urut prioritas.
const REPLY_ID_KEYS = [
  "id",
  "selected_id",
  "selectedId",
  "row_id",
  "rowId",
  "selectedRowId",
  "button_id",
  "buttonId",
  "command",
  "cmd",
  "response",
  "value"
];
const REPLY_LABEL_KEYS = ["display_text", "displayText", "title", "text", "name"];
const parseParams = p => {
  try {
    return typeof p === "string" ? JSON.parse(p) : (p ?? {});
  } catch {
    return {};
  }
};
const firstOf = (o, keys) =>
  keys
    .map(k => o?.[k])
    .find(v => typeof v === "string" && v.trim())
    ?.trim();

/** Jawaban tombol/list/native flow → { id, label } (id = perintah yang dikirim tombol, label = teks tampil), atau null. */
function replyOf(message) {
  const m = unwrapMessage(message) || message || {};
  const b = m.buttonsResponseMessage ?? m.templateButtonReplyMessage;
  if (b)
    return {
      id: (b.selectedButtonId ?? b.selectedId ?? "").trim(),
      label: (b.selectedDisplayText ?? "").trim()
    };
  const l = m.listResponseMessage;
  if (l)
    return { id: (l.singleSelectReply?.selectedRowId ?? "").trim(), label: (l.title ?? "").trim() };
  const nf = m.interactiveResponseMessage?.nativeFlowResponseMessage;
  if (nf) {
    const p = parseParams(nf.paramsJson);
    return {
      id: firstOf(p, REPLY_ID_KEYS) ?? "",
      label: firstOf(p, REPLY_LABEL_KEYS) ?? m.interactiveResponseMessage?.body?.text?.trim() ?? ""
    };
  }
  return null;
}
const getBody = msgText;
function parseMention(text = "") {
  if (typeof text !== "string") return [];
  const matches = [...text.matchAll(/@([0-9]{5,20})(?:@s\.whatsapp\.net)?/g)];
  return matches.map(v => `${v[1]}@s.whatsapp.net`);
}
function getMentions(message, sock = null) {
  if (!message) return [];
  const m = unwrapMessage(message) || message;
  const mentions = [];
  const { msg } = payloadOfMsg(m);
  if (msg?.contextInfo?.mentionedJid) mentions.push(...msg.contextInfo.mentionedJid);
  if (m?.contextInfo?.mentionedJid) mentions.push(...m.contextInfo.mentionedJid);
  if (m?.extendedTextMessage?.contextInfo?.mentionedJid)
    mentions.push(...m.extendedTextMessage.contextInfo.mentionedJid);
  if (m?.interactiveMessage?.contextInfo?.mentionedJid)
    mentions.push(...m.interactiveMessage.contextInfo.mentionedJid);
  if (m?.interactiveResponseMessage?.contextInfo?.mentionedJid)
    mentions.push(...m.interactiveResponseMessage.contextInfo.mentionedJid);
  if (m?.groupMentionedMessage?.contextInfo?.mentionedJid) {
    mentions.push(...m.groupMentionedMessage.contextInfo.mentionedJid);
  }
  const text = msgText(m);
  if (text) {
    mentions.push(...parseMention(text));
  }
  return [...new Set(mentions.map(j => lidToJid(decodeJid(j), sock)).filter(Boolean))];
}
/** mode: split (bawaan: body + footer apa adanya) | body (semua teks di body) | footer (body jadi judul pendek, teks di footer) */
function placeButtonText(mode, body, footer, options = {}) {
  const b = String(body ?? "").trim();
  const f = String(footer ?? "").trim();
  if (mode === "body") return { body: [b, f].filter(Boolean).join("\n\n"), footer: "" };
  if (mode === "footer") {
    const title = String(options.title || options.header || "").trim();
    return { body: title || "‎", footer: [b, f].filter(Boolean).join("\n\n") };
  }
  return { body, footer };
}

function applyButtons(builder, buttons = [], opts = {}) {
  if (!builder || !Array.isArray(buttons)) return;
  if (!opts.raw) buttons = buttonsMod.tidyButtons(buttons, { fold: !opts.sheet, mode: opts.mode }); // dedupe, label ringkas, tombol berlebih dilipat jadi satu daftar
  for (let b of buttons) {
    if (!b) continue;
    if (b.name === "") {
      builder.addButton("", ""); // tombol berisi nama kosong (ikon bawaan WA), seperti pesan menu contoh
      continue;
    }
    if (typeof b === "string") b = buttonsMod.parseButton(b); // singkatan: "Ya|.ya", "url:Web|https://…", "list:…"
    if (b.name && b.buttonParamsJson) {
      builder.addButton(b.name, b.buttonParamsJson);
    } else if (Array.isArray(b)) {
      const [displayText, param, type = "quick_reply", extra = false] = b;
      if (type === "cta_url") {
        builder.addUrl(displayText, param, Boolean(extra));
      } else if (type === "cta_copy") {
        builder.addCopy(displayText, param);
      } else if (type === "cta_call") {
        builder.addCall(displayText, param);
      } else if (type === "single_select") {
        builder.addSelection(displayText);
        for (const sec of param ?? []) {
          builder.makeSection(sec.title ?? "", sec.highlight_label ?? "");
          for (const row of sec.rows ?? []) {
            builder.makeRow(row.header ?? "", row.title ?? "", row.description ?? "", row.id ?? "");
          }
        }
      } else {
        builder.addReply(displayText, param || displayText);
      }
    } else if (typeof b === "object") {
      const type =
        b.name ||
        b.type ||
        (b.url
          ? "cta_url"
          : b.copy || b.copy_code
            ? "cta_copy"
            : b.phone || b.phone_number
              ? "cta_call"
              : b.sections
                ? "single_select"
                : "quick_reply");
      const displayText = b.text || b.display_text || b.displayText || b.title || "";
      if (type === "cta_url") {
        builder.addUrl(displayText, b.url, Boolean(b.webview_interaction));
      } else if (type === "cta_copy") {
        builder.addCopy(displayText, b.code || b.copy_code || b.copy);
      } else if (type === "cta_call") {
        builder.addCall(displayText, b.phone || b.phone_number || b.id);
      } else if (type === "cta_reminder") {
        builder.addReminder(displayText, b.id || displayText);
      } else if (type === "cta_cancel_reminder") {
        builder.addCancelReminder(displayText, b.id || displayText);
      } else if (type === "address_message") {
        builder.addAddress(displayText, b.id || displayText);
      } else if (type === "send_location") {
        builder.addLocation(b.params ?? {});
      } else if (type === "request_contact_info") {
        builder.addButton("request_contact_info", "{}");
      } else if (type === "single_select") {
        builder.addSelection(b.title || displayText || "Select Option");
        for (const sec of b.sections ?? []) {
          builder.makeSection(sec.title ?? "", sec.highlight_label ?? "");
          for (const row of sec.rows ?? []) {
            builder.makeRow(row.header ?? "", row.title ?? "", row.description ?? "", row.id ?? "");
          }
        }
      } else {
        builder.addReply(displayText, b.id || displayText);
      }
    }
  }
}

function findMediaNode(obj, depth = 0) {
  if (!obj || typeof obj !== "object" || depth > 12) return null;
  if (Buffer.isBuffer(obj)) return obj;
  const albumCards =
    obj?.albumMessage?.messages ||
    obj?.albumMessage?.cards ||
    obj?.verticalAlbumMessage?.messages ||
    obj?.verticalAlbumMessage?.cards ||
    obj?.interactiveMessage?.carouselMessage?.cards ||
    obj?.carouselMessage?.cards ||
    obj?.cards;
  if (Array.isArray(albumCards) && albumCards.length > 0) {
    const list = [];
    for (const card of albumCards) {
      const res = findMediaNode(card, depth + 1);
      if (res) {
        if (Array.isArray(res)) list.push(...res);
        else list.push(res);
      }
    }
    if (list.length > 0) return list;
  }
  if (obj.mediaKey && (obj.directPath || obj.url || obj.fileSha256 || obj.mimetype)) {
    return obj;
  }
  const interactiveHeader =
    obj?.interactiveMessage?.header || obj?.header || obj?.interactiveResponseMessage?.header;
  if (interactiveHeader) {
    const headerMedia =
      interactiveHeader.imageMessage ||
      interactiveHeader.videoMessage ||
      interactiveHeader.documentMessage ||
      interactiveHeader.locationMessage;
    if (headerMedia) {
      const found = findMediaNode(headerMedia, depth + 1);
      if (found) return found;
    }
  }
  // Prioritas otomatis: node media → pembungkus pesan → sisanya (loop umum di bawah)
  for (const [, node] of Wa.mediaEntries(obj)) {
    const res = findMediaNode(node, depth + 1);
    if (res) return res;
  }
  const wk = Wa.wrapperKey(obj);
  if (wk) {
    const res = findMediaNode(obj[wk], depth + 1);
    if (res) return res;
  }
  for (const k of Object.keys(obj)) {
    if (typeof obj[k] === "object" && obj[k] !== null && !Array.isArray(obj[k])) {
      const res = findMediaNode(obj[k], depth + 1);
      if (res) return res;
    }
  }
  return null;
}

function resolveMediaType(node) {
  const mime = String(node?.mimetype ?? "").toLowerCase();
  if (node?.isAnimated !== undefined || mime.includes("webp") || mime.includes("sticker"))
    return "sticker";
  if (mime.startsWith("image/")) return "image";
  if (mime.startsWith("video/")) return "video";
  if (
    mime.startsWith("audio/") ||
    node?.ptt !== undefined ||
    mime.includes("ogg") ||
    mime.includes("opus")
  )
    return "audio";
  if (mime.startsWith("application/") || mime.startsWith("text/") || mime.includes("pdf"))
    return "document";
  return "document";
}
async function dlNode(target, customType = null) {
  try {
    if (!target) return null;
    if (Buffer.isBuffer(target)) return target;
    let mediaNode = target;
    if (typeof unwrapMessage === "function") mediaNode = unwrapMessage(mediaNode) || mediaNode;
    if (typeof findMediaNode === "function") mediaNode = findMediaNode(mediaNode) || mediaNode;
    if (Array.isArray(mediaNode)) {
      const downloadTasks = mediaNode.map(node => dlNode(node, customType));
      const results = (await Promise.all(downloadTasks)).filter(Boolean);
      if (results.length === 0) return null;
      return results.length === 1 ? results[0] : results;
    }
    mediaNode = Wa.unwrap(mediaNode) ?? mediaNode;
    // pembungkus yang tidak dikenal unwrapMessage zapo (mis. viewOnceMessageV2Extension) ditelusuri semua lapisan
    const deep = ViewOnce.inspect(target);
    if (deep?.node && !Wa.mediaEntries(mediaNode)[0]) mediaNode = { [deep.key]: deep.node };
    let detectedType = null;
    const [mediaKey, mediaInner] = Wa.mediaEntries(mediaNode)[0] ?? [];
    if (mediaKey) {
      detectedType = Wa.mediaName(mediaKey);
      mediaNode = mediaInner;
    }
    if (!mediaNode || typeof mediaNode !== "object" || Buffer.isBuffer(mediaNode)) {
      return Buffer.isBuffer(mediaNode) ? mediaNode : null;
    }
    const hasMediaKey = Boolean(mediaNode.mediaKey || mediaNode.directPath || mediaNode.url);
    if (!hasMediaKey) {
      return null;
    }
    let downloadType = customType
      ? String(customType)
          .replace(/Message$/i, "")
          .toLowerCase()
      : detectedType || resolveMediaType(mediaNode);
    if (downloadType === "ptv") downloadType = "video";
    const allowedTypes = new Set(["image", "video", "audio", "sticker", "document"]);
    if (!allowedTypes.has(downloadType)) {
      const mime = (mediaNode.mimetype ?? "").toLowerCase();
      if (mime.startsWith("image/webp")) downloadType = "sticker";
      else if (mime.startsWith("image/")) downloadType = "image";
      else if (mime.startsWith("video/")) downloadType = "video";
      else if (mime.startsWith("audio/")) downloadType = "audio";
      else if (mime) downloadType = "document";
      else return null;
    }
    const stream = await dlContent(mediaNode, downloadType);
    const chunks = [];
    for await (const chunk of stream) {
      chunks.push(chunk);
    }
    const buffer = Buffer.concat(chunks);
    return buffer.length > 0 ? buffer : null;
  } catch (err) {
    const errMsg = err?.message || String(err);
    const isIgnored = /404|410|expired|rate-overlimit|bad decrypt|stream ended|mediaKey/i.test(
      errMsg
    );
    if (!isIgnored && app.config?.debug) {
      console.warn(chalk.yellow(`[DownloadMedia Warning]: ${errMsg}`));
    }
    return null;
  }
}
function detectDevice(id = "") {
  if (!id) return "unknown";
  if (typeof Wa.getDevice === "function") {
    const dev = Wa.getDevice(id);
    if (dev) return dev;
  }
  if (/^3A.{18}$/.test(id)) return "ios";
  if (/^3E.{20}$/.test(id)) return "web";
  if (/^(.{21}|.{32})$/.test(id)) return "android";
  if (/^.{18}$/.test(id)) return "desktop";
  return "unknown";
}
function foreignBot(id = "") {
  if (!id) return false;
  const foreignPrefixes = ["BAE", "B1E", "3EB0", "WA"];
  const foreignLengths = [12, 16, 20, 22, 40];
  return foreignPrefixes.some(pfx => id.startsWith(pfx)) || foreignLengths.includes(id.length);
}
const extractIE = Toolkit.extractIE;
async function pushText(sock, message, text, chatUpdate = {}) {
  const targetJid = decodeJid(message.chat || message.key?.remoteJid);
  const senderJid = decodeJid(message.sender || message.key?.participant || targetJid);
  const isGroup = isJidGroup(targetJid) || targetJid.endsWith("@g.us");
  const generated = await mkMsg(
    targetJid,
    {
      text,
      mentions: message.mentionedJid || message.mentions || [senderJid]
    },
    {
      userJid: sock.user?.id ? decodeJid(sock.user.id) : sock.user?.jid,
      quoted: message.quoted && (message.quoted?.fakeObj || message.quoted)
    }
  );
  const myJid = decodeJid(sock.user?.id || sock.user?.jid || "");
  generated.key.fromMe = sameUser(senderJid, myJid);
  generated.key.id = message.key?.id || generated.key.id;
  generated.pushName = message.pushName || message.name || message.pushname;
  if (isGroup) {
    generated.key.participant = senderJid;
    generated.participant = senderJid;
  }
  const msgObj = {
    ...chatUpdate,
    messages: [proto.WebMessageInfo.fromObject(generated)],
    type: "append"
  };
  sock.ev.emit("messages.upsert", msgObj);
}
async function copyNForward(
  sock,
  jid,
  message,
  forwardingScore = true,
  options = {},
  quoted = undefined
) {
  if (!message) return null;
  const cleanTargetJid = Wa.jidNorm ? Wa.jidNorm(decodeJid(jid)) : decodeJid(jid);
  try {
    let webMsg = null;
    if (message.key && message.message) {
      webMsg = message;
    } else if (message.fakeObj || message.vM) {
      webMsg = message.fakeObj || message.vM;
    } else {
      const raw = message.rawMessage || message.message || message.msg || message;
      let constructedMessage =
        raw?.message ||
        (raw?.mtype
          ? {
              [raw.mtype]: raw.msg || raw
            }
          : raw);
      if (
        !constructedMessage ||
        typeof constructedMessage !== "object" ||
        Object.keys(constructedMessage).length === 0
      ) {
        constructedMessage = {
          conversation: message.text || message.body || " "
        };
      }
      webMsg = {
        key: message.key || {
          remoteJid: cleanTargetJid,
          id: message.id || "3EB0" + crypto.randomBytes(8).toString("hex").toUpperCase(),
          fromMe: Boolean(message.fromMe)
        },
        message: constructedMessage,
        messageTimestamp: Math.floor(Date.now() / 1e3)
      };
    }
    const validWebMessage = proto.WebMessageInfo.fromObject(webMsg);
    let forwardContent = null;
    try {
      forwardContent = await fwdContent(validWebMessage, Boolean(forwardingScore));
    } catch {
      forwardContent = validWebMessage.message;
    }
    if (!forwardContent) return null;
    const mtype = Object.keys(forwardContent)[0];
    if (!mtype || !forwardContent[mtype]) return null;
    if (forwardContent[mtype].viewOnce) delete forwardContent[mtype].viewOnce;
    forwardContent[mtype].contextInfo ||= {};
    Object.assign(forwardContent[mtype].contextInfo, options.contextInfo ?? {});
    if (forwardingScore) {
      forwardContent[mtype].contextInfo.isForwarded = true;
      forwardContent[mtype].contextInfo.forwardingScore =
        typeof forwardingScore === "number" ? forwardingScore : 1;
    } else if (forwardingScore === false) {
      delete forwardContent[mtype].contextInfo.isForwarded;
      delete forwardContent[mtype].contextInfo.forwardingScore;
    }
    if (forwardContent[mtype].contextInfo?.participant?.endsWith?.("@lid")) {
      delete forwardContent[mtype].contextInfo.participant;
    }
    let validQuoted = quoted?.key ? quoted : quoted || undefined;
    if (validQuoted && (!validQuoted.message || typeof validQuoted.message !== "object")) {
      validQuoted = undefined;
    }
    const finalMsg = await buildMsg(cleanTargetJid, forwardContent, {
      userJid: sock.user?.id ? decodeJid(sock.user.id) : sock.user?.jid,
      quoted: validQuoted,
      ephemeralExpiration: options.ephemeralExpiration || WA_DEFAULT_EPHEMERAL,
      ...options
    });
    const isInteractive = Boolean(
      finalMsg?.message?.viewOnceMessage?.message?.interactiveMessage ||
      finalMsg?.message?.interactiveMessage
    );
    if (finalMsg?.message && finalMsg?.key?.id) {
      if (isInteractive) {
        await relayUi(sock, cleanTargetJid, finalMsg.message, {
          messageId: finalMsg.key.id,
          ...options
        });
      } else {
        await sock.relayMessage(cleanTargetJid, finalMsg.message, {
          messageId: finalMsg.key.id,
          ...options
        });
      }
      return finalMsg;
    }
    return finalMsg;
  } catch (err) {
    console.error(chalk.red("[copyNForward Error]"), err?.message || err);
    throw err;
  }
}
/** Ringkasan satu pesan yang dikutip: tipe, media, teks, flag (dipakai quoted level 1 dan bersarang). */
function describeQuoted(raw) {
  const msg = unwrapMessage(raw) || raw;
  const mediaNode = findMediaNode(msg);
  const { mtype, msg: parsed } = payloadOfMsg(msg);
  const media =
    mediaNode ||
    (typeof parsed === "string" ? { text: parsed, conversation: parsed } : (parsed ?? {}));
  const mimetype = media?.mimetype ?? "";
  const isMedia = Boolean(
    mediaNode ||
    (media && (/image|video|sticker|audio|document|webp/.test(mimetype) || Wa.isMediaType(mtype)))
  );
  const mediaType = isMedia
    ? mediaNode
      ? resolveMediaType(mediaNode)
      : mtype.replaceAll(/Message/gi, "").toLowerCase()
    : null;
  const text = msgText(raw) || "";
  return {
    msg,
    mtype,
    media,
    mimetype: mimetype || null,
    isMedia,
    mediaType,
    text,
    isViewOnce: Boolean(
      ViewOnce.isViewOnce(raw) || ViewOnce.isViewOnce(msg) || Wa.hasViewOnce(raw) || media?.viewOnce
    ),
    isAnimated: Boolean(msg?.stickerMessage?.isAnimated || media?.isAnimated),
    fileName: media?.fileName ?? null,
    fileSize: media?.fileLength ? Number(media.fileLength) : null
  };
}
/** Bangun key + WebMessageInfo untuk pesan yang dikutip. */
function quotedKeyOf(ctx, { stanzaId, sender, isFromMe, raw, msg }) {
  const key = {
    remoteJid: ctx.id,
    fromMe: isFromMe,
    id: stanzaId || "3EB0" + crypto.randomBytes(8).toString("hex").toUpperCase(),
    ...(ctx.isGroup ? { participant: sender } : {})
  };
  const payload =
    typeof raw === "object" && raw !== null ? raw : { conversation: msgText(raw) || " " };
  const fakeObj = proto.WebMessageInfo.fromObject({
    key,
    message: msg ?? payload,
    messageTimestamp: Math.floor(Date.now() / 1e3)
  });
  return { key, fakeObj };
}
/** Objek quoted tunggal — SATU builder untuk quoted dan quoted.quoted (menghapus kode kembar). Alias lama dipertahankan. */
function buildQuotedObj(
  sock,
  ctx,
  d,
  { raw, info, stanzaId, sender, isFromMe, key, fakeObj, nested = null, extra = {} }
) {
  return {
    chat: ctx.id,
    from: ctx.id,
    sender,
    senderNumber: extractNum(sender),
    id: stanzaId || key.id,
    device: detectDevice(stanzaId),
    isForeignBot: foreignBot(stanzaId),
    fromMe: isFromMe,
    isFromMe,
    message: d.msg,
    rawMessage: raw,
    fakeObj,
    vM: fakeObj,
    quoted: nested,
    msgType: d.mtype,
    mtype: d.mtype,
    type: d.mtype,
    msg: d.media,
    media: d.media,
    text: d.text,
    body: d.text,
    contextInfo: info,
    mimetype: d.mimetype,
    isMedia: d.isMedia,
    mediaType: d.mediaType,
    isViewOnce: d.isViewOnce,
    isAnimated: d.isAnimated,
    fileName: d.fileName,
    fileSize: d.fileSize,
    key,
    ...extra,
    async download() {
      return dlNode(d.msg || raw || d.media, d.mediaType);
    },
    async copyNForward(jid = ctx.chat, forwardingScore = true, options = {}) {
      return copyNForward(sock, jid, fakeObj, forwardingScore, options);
    },
    async delete() {
      return sendSafe(sock, ctx.chat, { delete: key });
    },
    getQuotedObj() {
      return nested || fakeObj;
    }
  };
}

async function smsg(sock, msg) {
  if (!msg) return null;
  if (msg.pushName) msg.pushName = cleanName(msg.pushName);
  if (msg.key?.id) {
    app.caches.messages.set(msg.key.id, {
      key: msg.key,
      message: msg.message,
      sender: msg.key?.participant || msg.participant || msg.key?.remoteJid,
      timestamp: Date.now()
    });
    const rawMsg = msg.message ?? {};
    if (rawMsg.albumMessage) {
      if (!app.caches.album.has(msg.key.id)) {
        app.caches.album.set(msg.key.id, {
          expectedCount:
            (rawMsg.albumMessage.expectedImageCount ?? 0) +
            (rawMsg.albumMessage.expectedVideoCount ?? 0),
          items: []
        });
      }
    }
    const assoc =
      rawMsg.associatedChildMessage?.messageContextInfo?.messageAssociation ||
      rawMsg[Object.keys(rawMsg)[0]]?.contextInfo?.messageAssociation;
    if (assoc && assoc.associationType === 1 && assoc.parentMessageKey?.id) {
      const parentId = assoc.parentMessageKey.id;
      if (!app.caches.album.has(parentId)) {
        app.caches.album.set(parentId, {
          expectedCount: 0,
          items: []
        });
      }
      app.caches.album.get(parentId).items.push(rawMsg);
    }
  }
  if (typeof sock.pushText !== "function") {
    sock.pushText = (m, text, update = {}) => pushText(sock, m, text, update);
  }
  if (typeof sock.copyNForward !== "function") {
    sock.copyNForward = (jid, message, forwardingScore = true, options = {}, quoted = undefined) =>
      copyNForward(sock, jid, message, forwardingScore, options, quoted);
  }
  const botId = decodeJid(sock?.user?.id || sock?.user?.jid || "");
  const botLid = sock?.user?.lid ? decodeJid(sock?.user?.lid) : null;
  const botNumber = extractNum(botId);
  let isEdited = false;
  let rawMessage = msg.message ?? {};
  const isStubEdit = Boolean(msg.messageStubType === 68 || msg.stubType === 68);
  const protocolMsg = rawMessage?.protocolMessage;
  const isProtoEdit =
    Boolean(
      protocolMsg &&
      (protocolMsg.type === 14 ||
        protocolMsg.type === proto.ProtocolMessage?.Type?.MESSAGE_EDIT ||
        Boolean(protocolMsg.editedMessage))
    ) || Boolean(rawMessage?.editedMessage);
  if (isStubEdit || isProtoEdit) {
    isEdited = true;
    let unwrappedEdit =
      protocolMsg?.editedMessage ||
      rawMessage?.editedMessage?.message ||
      rawMessage?.editedMessage ||
      null;
    if (!unwrappedEdit && msg.messageStubParameters?.[0]) {
      try {
        const parsedStub =
          typeof msg.messageStubParameters[0] === "string"
            ? JSON.parse(msg.messageStubParameters[0])
            : msg.messageStubParameters[0];
        unwrappedEdit = parsedStub?.message || parsedStub;
      } catch {}
    }
    if (unwrappedEdit) {
      rawMessage = unwrappedEdit;
      msg.message = rawMessage;
      if (protocolMsg?.key) {
        msg.key = {
          ...msg.key,
          ...protocolMsg.key,
          participant: msg.key?.participant || protocolMsg.key?.participant
        };
      }
    }
  }
  const m = unwrapMessage(rawMessage) || rawMessage;
  const ctx = {};
  ctx.key = msg.key ?? {};
  ctx.sock = sock;
  ctx.isEdited = isEdited;
  ctx.botId = botId;
  ctx.botLid = botLid;
  ctx.botJid = botId;
  ctx.botNumber = botNumber;
  const remoteJid = msg.key?.remoteJid ?? "";
  const remoteJidAlt = msg.key?.remoteJidAlt ?? null;
  const participantJid = msg.key?.participantJid ?? null;
  const participantAlt = msg.key?.participantAlt ?? null;
  if (msg.key?.participant && participantJid) {
    app.caches.lidToPhone.set(decodeJid(msg.key.participant), decodeJid(participantJid));
  }
  if (remoteJid?.endsWith("@lid") && remoteJidAlt) {
    app.caches.lidToPhone.set(decodeJid(remoteJid), decodeJid(remoteJidAlt));
  }
  const isGroup = isJidGroup ? isJidGroup(remoteJid) : remoteJid.endsWith("@g.us");
  const isStatus = Boolean(remoteJid === "status@broadcast" || remoteJid.startsWith("status@"));
  const isChannel = Boolean(remoteJid.endsWith("@newsletter"));
  const rawSender = isGroup
    ? participantJid || msg.key?.participant || msg.participant || participantAlt || ""
    : remoteJidAlt || participantJid || msg.key?.participant || remoteJid;
  const rawSenderAlt = participantJid || participantAlt || remoteJidAlt || null;
  let resolvedChat = await lidToPn(remoteJid, sock, remoteJidAlt);
  if (resolvedChat.endsWith("@lid") && typeof resolveLid === "function") {
    const pro = await resolveLid(sock, resolvedChat);
    if (pro.jid) resolvedChat = pro.jid;
  }
  ctx.id = resolvedChat;
  ctx.chat = ctx.id;
  ctx.from = ctx.id;
  ctx.group = isGroup;
  ctx.isGroup = isGroup;
  ctx.isStatus = isStatus;
  ctx.isChannel = isChannel;
  ctx.broadcast = Boolean(msg.broadcast || isStatus);
  ctx.status = msg.status ?? 2;
  ctx.messageTimestamp = msg.messageTimestamp
    ? parseInt(msg.messageTimestamp)
    : Math.floor(Date.now() / 1e3);
  let resolvedSender = await lidToPn(rawSender, sock, rawSenderAlt);
  if (resolvedSender.endsWith("@lid") && typeof resolveLid === "function") {
    const pro = await resolveLid(sock, resolvedSender);
    if (pro.jid) resolvedSender = pro.jid;
  }
  ctx.sender = resolvedSender;
  ctx.senderAlt = rawSenderAlt ? decodeJid(rawSenderAlt) : null;
  ctx.userPhoneJid = !ctx.sender.endsWith("@lid")
    ? ctx.sender
    : ctx.senderAlt && !ctx.senderAlt.endsWith("@lid")
      ? ctx.senderAlt
      : ctx.sender;
  ctx.senderNumber = extractNum(ctx.userPhoneJid);
  if (
    !isGroup &&
    ctx.chat.endsWith("@lid") &&
    ctx.userPhoneJid &&
    !ctx.userPhoneJid.endsWith("@lid")
  ) {
    ctx.chat = ctx.userPhoneJid;
    ctx.id = ctx.userPhoneJid;
    ctx.from = ctx.userPhoneJid;
  }
  ctx.pushName = msg.pushName ?? null;
  ctx.pushname = ctx.pushName;
  ctx.fromMe = Boolean(msg.key?.fromMe);
  ctx.isFromMe = ctx.fromMe;
  ctx.isBot =
    sameUser(ctx.sender, botId) ||
    (botLid && sameUser(ctx.sender, botLid)) ||
    (ctx.senderAlt && sameUser(ctx.senderAlt, botId)) ||
    (ctx.senderAlt && botLid && sameUser(ctx.senderAlt, botLid));
  const rawOwners = [
    ...(Array.isArray(app.config?.owner) ? app.config.owner.flat(Infinity) : [app.config?.owner]),
    app.config?.author?.number
  ].filter(Boolean);
  const ownerNumbers = new Set();
  const ownerJids = new Set();
  for (const o of rawOwners) {
    const num = String(o).replaceAll(/\D/g, "");
    if (num.length >= 6) {
      ownerNumbers.add(num);
      ownerJids.add(`${num}@s.whatsapp.net`);
    }
  }
  for (const num of ownerNumbers) {
    if (ctx.senderNumber === num && rawSender.endsWith("@lid")) {
      app.caches.lidToPhone.set(rawSender, `${num}@s.whatsapp.net`);
      ctx.sender = `${num}@s.whatsapp.net`;
      ctx.userPhoneJid = `${num}@s.whatsapp.net`;
    }
  }
  function checkIsOwner(candidates = []) {
    return candidates.filter(Boolean).some(cand => {
      const cleanCand = decodeJid(cand);
      const candNum = extractNum(cleanCand);
      return (
        ownerJids.has(cleanCand) ||
        ownerNumbers.has(candNum) ||
        ownerJids.has(Wa.jidNorm(cleanCand))
      );
    });
  }
  const isOwnerJid = checkIsOwner([
    ctx.sender,
    ctx.senderAlt,
    ctx.userPhoneJid,
    ctx.senderNumber,
    rawSender,
    rawSenderAlt
  ]);
  const userData = app.db?.user?.[ctx.userPhoneJid] || app.db?.user?.[ctx.sender] || null;
  ctx.user = userData;
  ctx.groupData = ctx.isGroup ? (app.db?.group?.[ctx.chat] ?? null) : null;
  ctx.db = app.db ?? {};
  ctx.isROwner = isOwnerJid || ctx.isFromMe;
  ctx.isOwner = ctx.isFromMe || ctx.isBot || isOwnerJid || userData?.ownerAcces === true;
  ctx.isPremium = Boolean(userData?.premium?.status || ctx.isOwner);
  const { mtype, msg: parsedMsg } = payloadOfMsg(m);
  ctx.rawMessage = rawMessage;
  ctx.message = m;
  ctx.mtype = mtype;
  ctx.msgType = mtype;
  ctx.type = mtype;
  ctx.msg = parsedMsg;
  ctx.timestamp = msg.messageTimestamp ? parseInt(msg.messageTimestamp) * 1e3 : Date.now();
  const keyId = msg.key?.id || ctx.key?.id || "";
  ctx.device = detectDevice(keyId);
  ctx.isForeignBot = foreignBot(keyId);
  ctx.text = msgText(rawMessage) || msgText(m) || "";
  ctx.body = ctx.text;
  ctx.mentionedJid = getMentions(rawMessage, sock);
  ctx.mentions = ctx.mentionedJid;
  ctx.link = [...new Set(ctx.text.match(/https?:\/\/[^\s]+/gi) || [])];
  ctx.reaction = m.reactionMessage
    ? {
        emoji: m.reactionMessage.text,
        key: m.reactionMessage.key
      }
    : null;
  ctx.isReaction = Boolean(ctx.reaction);
  const reply = replyOf(m);
  const selectedId = reply?.id || null;
  const selectedRowId = m.listResponseMessage ? selectedId : null;
  ctx.replyInfo = reply; // { id, label } jawaban tombol/list (dipakai plugin buttonres)
  ctx.selectedId = selectedId;
  ctx.selectedRowId = selectedRowId;
  const prefixConfig = app.config?.prefix || ["!", ".", "/", "#"];
  const contextInfo =
    m?.contextInfo ||
    parsedMsg?.contextInfo ||
    m?.extendedTextMessage?.contextInfo ||
    m?.imageMessage?.contextInfo ||
    m?.videoMessage?.contextInfo ||
    m?.documentMessage?.contextInfo ||
    m?.stickerMessage?.contextInfo ||
    m?.audioMessage?.contextInfo ||
    rawMessage?.messageContextInfo ||
    null;
  ctx.contextInfo = contextInfo;
  ctx.quoted = null;
  if (contextInfo?.quotedMessage) {
    const rawQuoted = contextInfo.quotedMessage;
    const qd = describeQuoted(rawQuoted);
    const { msg: qMsg, media: qMedia } = qd;
    const quotedStanzaId = String(
      contextInfo.stanzaId ||
        contextInfo.id ||
        contextInfo.stanzaID ||
        contextInfo.quotedMessageId ||
        (contextInfo.remoteJid === "status@broadcast"
          ? "3EB0" + crypto.randomBytes(8).toString("hex").toUpperCase()
          : "") ||
        ""
    ).trim();
    const cachedQuoted = cachedMsg(quotedStanzaId);
    let groupParticipantsList = [];
    if (ctx.isGroup) {
      groupParticipantsList =
        sock?.store?.groupMetadata?.[ctx.id]?.participants ||
        sock?.chats?.[ctx.id]?.participants ||
        [];
    }
    let cleanQuotedSender = "";
    let quotedIsFromMe = false;
    if (!ctx.isGroup) {
      const isStanzaFromBot = Boolean(
        quotedStanzaId.startsWith("3EB0") ||
        quotedStanzaId.startsWith("BAE5") ||
        cachedQuoted?.isFromMe
      );
      if (contextInfo.participant) {
        const p = decodeJid(contextInfo.participant);
        if (botLid && sameUser(p, botLid)) {
          cleanQuotedSender = botId;
          quotedIsFromMe = true;
        } else if (botId && sameUser(p, botId)) {
          cleanQuotedSender = botId;
          quotedIsFromMe = true;
        } else {
          cleanQuotedSender = await lidToPn(p, sock, null, []);
          quotedIsFromMe = sameUser(cleanQuotedSender, botId);
        }
      } else if (ctx.isFromMe) {
        cleanQuotedSender = ctx.chat;
        quotedIsFromMe = false;
      } else {
        if (isStanzaFromBot || !contextInfo.participant) {
          cleanQuotedSender = botId;
          quotedIsFromMe = true;
        } else {
          cleanQuotedSender = ctx.chat;
          quotedIsFromMe = false;
        }
      }
    } else {
      const rawQuotedSender = contextInfo.participant || contextInfo.participantAlt || "";
      cleanQuotedSender = await lidToPn(
        decodeJid(rawQuotedSender),
        sock,
        contextInfo.participantAlt,
        groupParticipantsList
      );
      quotedIsFromMe =
        sameUser(cleanQuotedSender, botId) ||
        (botLid ? sameUser(cleanQuotedSender, botLid) : false);
    }
    const { key: quotedKey, fakeObj } = quotedKeyOf(ctx, {
      stanzaId: quotedStanzaId,
      sender: cleanQuotedSender,
      isFromMe: quotedIsFromMe,
      raw: rawQuoted
    });
    const innerContextInfo =
      qMedia?.contextInfo ||
      qMsg?.contextInfo ||
      rawQuoted?.contextInfo ||
      rawQuoted?.extendedTextMessage?.contextInfo ||
      rawQuoted?.imageMessage?.contextInfo ||
      rawQuoted?.videoMessage?.contextInfo ||
      rawQuoted?.documentMessage?.contextInfo ||
      rawQuoted?.stickerMessage?.contextInfo ||
      rawQuoted?.audioMessage?.contextInfo ||
      null;
    // Rantai kutipan bertingkat (reply → reply → reply …, maks 6 tingkat): tiap tingkat membawa `.quoted` berikutnya.
    // Sumber tingkat berikutnya: contextInfo di dalam pesan kutipan, atau pesan yang sama di cache store (stanzaId).
    function ctxOf(rawMsg) {
      const u = unwrapMessage(rawMsg) || rawMsg;
      return payloadOfMsg(u)?.msg?.contextInfo || u?.contextInfo || null;
    }
    async function buildChain(info, depth) {
      const nestedRaw = info?.quotedMessage;
      if (!nestedRaw || depth > 5) return null;
      const nd = describeQuoted(nestedRaw);
      const senderRaw =
        info.participant || info.participantAlt || info.remoteJidAlt || info.remoteJid || "";
      let sender = await lidToPn(decodeJid(senderRaw), sock, null, groupParticipantsList);
      if (sender.endsWith("@lid") && typeof resolveLid === "function") {
        const pro = await resolveLid(sock, sender);
        if (pro.jid) sender = pro.jid;
      }
      const fromMe = sender
        ? sameUser(sender, botId) || (botLid ? sameUser(sender, botLid) : false)
        : false;
      const stanza = String(info.stanzaId || info.id || "");
      const nk = quotedKeyOf(ctx, {
        stanzaId: stanza,
        sender,
        isFromMe: fromMe,
        raw: nestedRaw,
        msg: nd.msg
      });
      let nextInfo = ctxOf(nestedRaw);
      if (!nextInfo?.quotedMessage && stanza) {
        const c = cachedMsg(stanza);
        const cm = c?.message || c?.rawMessage;
        nextInfo = cm ? ctxOf(cm) : null;
      }
      const deeper = nextInfo?.quotedMessage ? await buildChain(nextInfo, depth + 1) : null;
      return buildQuotedObj(sock, ctx, nd, {
        raw: nestedRaw,
        info,
        stanzaId: stanza,
        sender,
        isFromMe: fromMe,
        nested: deeper,
        ...nk
      });
    }
    let nestedQuoted = cachedQuoted?.quoted ?? null;
    if (!nestedQuoted) {
      const cachedMsg = cachedQuoted?.message || cachedQuoted?.rawMessage || cachedQuoted;
      const cachedUnwrapped = unwrapMessage(cachedMsg) || cachedMsg;
      const cachedPayload = payloadOfMsg(cachedUnwrapped)?.msg;
      const targetInnerContext = innerContextInfo?.quotedMessage
        ? innerContextInfo
        : cachedUnwrapped?.contextInfo?.quotedMessage
          ? cachedUnwrapped.contextInfo
          : cachedPayload?.contextInfo?.quotedMessage
            ? cachedPayload.contextInfo
            : cachedMsg?.extendedTextMessage?.contextInfo?.quotedMessage
              ? cachedMsg.extendedTextMessage.contextInfo
              : null;
      if (targetInnerContext?.quotedMessage) nestedQuoted = await buildChain(targetInnerContext, 0);
    }
    const quotedText = qd.text;
    const quotedSenderNumber = extractNum(cleanQuotedSender);
    const isQuotedOwner = checkIsOwner([cleanQuotedSender, quotedSenderNumber]);
    const isQuotedBot =
      sameUser(cleanQuotedSender, botId) ||
      (botLid && sameUser(cleanQuotedSender, botLid)) ||
      foreignBot(quotedStanzaId);
    let qPrefix = null;
    if (prefixConfig instanceof RegExp) {
      qPrefix = quotedText.match(prefixConfig)?.[0] ?? null;
    } else if (Array.isArray(prefixConfig)) {
      qPrefix = prefixConfig.find(p => quotedText.startsWith(p)) || null;
    } else if (typeof prefixConfig === "string" && quotedText.startsWith(prefixConfig)) {
      qPrefix = prefixConfig;
    }
    const qCleanText = qPrefix ? quotedText.slice(qPrefix.length).trim() : quotedText;
    const qParts =
      qCleanText
        .match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g)
        ?.map(p => p.replaceAll(/^["']|["']$/g, "")) ?? [];
    const quotedMentions = getMentions(rawQuoted, sock);
    ctx.quoted = buildQuotedObj(sock, ctx, qd, {
      raw: rawQuoted,
      info: innerContextInfo || contextInfo,
      stanzaId: quotedStanzaId,
      sender: cleanQuotedSender,
      isFromMe: quotedIsFromMe,
      key: quotedKey,
      fakeObj,
      nested: nestedQuoted,
      extra: {
        isBot: Boolean(isQuotedBot),
        isOwner: Boolean(quotedIsFromMe || isQuotedOwner || isQuotedBot),
        isROwner: Boolean(isQuotedOwner || quotedIsFromMe),
        mentions: quotedMentions,
        mentionedJid: quotedMentions,
        prefix: qPrefix,
        command: qParts[0]?.toLowerCase() ?? null,
        cmd: qParts[0]?.toLowerCase() ?? null,
        args: qParts.slice(1),
        query: qCleanText.slice((qParts[0] ?? "").length).trim()
      }
    });
  }
  if (ctx.quoted?.id) {
    // Kutipan WhatsApp membuang mediaKey (terutama View Once). Pakai salinan asli dari cache/store/vault bila ada,
    // sehingga ctx.quoted.download() tetap bekerja walau sudah restart atau media sudah dibuka.
    const q = ctx.quoted;
    const qid = q.id;
    const origDownload = q.download;
    const original = () => cachedMsg(qid)?.message ?? null;
    q.original = original; // fungsi: pesan asli (mentah, lengkap kunci media) atau null
    q.vault = () => vault.vaultGet(qid);
    q.download = async (...a) => {
      const saved = vault.vaultRead(qid);
      if (saved?.buffer?.length) return saved.buffer;
      const orig = original();
      if (orig) {
        try {
          const buf = await dlNode(orig);
          if (buf?.length) return buf;
        } catch {}
      }
      return origDownload ? origDownload.apply(q, a) : null;
    };
  }
  const mediaContent = ctx.msg;
  const directMime = mediaContent?.mimetype ?? "";
  const isAlbumParent = Boolean(ctx.msgType === "albumMessage" || m?.albumMessage);
  const isAlbumChild = Boolean(contextInfo?.messageAssociation?.associationType === 1);
  const isAlbum = isAlbumParent || isAlbumChild;
  const directIsMedia = Boolean(
    isAlbum ||
    (mediaContent &&
      (/image|video|sticker|audio|document|webp/.test(directMime) ||
        Wa.isMediaType(ctx.msgType) ||
        ctx.msgType === "albumMessage"))
  );
  ctx.isAlbum = isAlbum;
  ctx.albumParentId = isAlbumChild
    ? contextInfo?.messageAssociation?.parentMessageKey?.id
    : isAlbumParent
      ? ctx.key?.id
      : null;
  const isViewOnce = Boolean(
    ViewOnce.isViewOnce(rawMessage) ||
    ViewOnce.isViewOnce(m) ||
    Wa.hasViewOnce(rawMessage) ||
    Wa.hasViewOnce(m) ||
    mediaContent?.viewOnce ||
    false
  );
  ctx.mimetype = directMime || ctx.quoted?.mimetype || null;
  ctx.hasOwnMedia = directIsMedia;
  ctx.isMedia = directIsMedia || (ctx.quoted?.isMedia ?? false);
  ctx.mediaType = isAlbum
    ? "album"
    : directIsMedia
      ? ctx.msgType?.replace(/Message/gi, "").toLowerCase()
      : (ctx.quoted?.mediaType ?? null);
  ctx.fileName = mediaContent?.fileName || ctx.quoted?.fileName || null;
  ctx.fileSize = mediaContent?.fileLength
    ? Number(mediaContent.fileLength)
    : (ctx.quoted?.fileSize ?? null);
  ctx.isViewOnce = isViewOnce;
  ctx.isAnimated = Boolean(
    m?.stickerMessage?.isAnimated || mediaContent?.isAnimated || ctx.quoted?.isAnimated || false
  );
  ctx.media = directIsMedia ? mediaContent : (ctx.quoted?.media ?? null);
  const text = (ctx.text ?? "").trim();
  let matchedPrefix = null;
  if (prefixConfig instanceof RegExp) {
    matchedPrefix = text.match(prefixConfig)?.[0] ?? null;
  } else if (Array.isArray(prefixConfig)) {
    matchedPrefix = prefixConfig.find(p => text.startsWith(p)) || null;
  } else if (typeof prefixConfig === "string" && text.startsWith(prefixConfig)) {
    matchedPrefix = prefixConfig;
  }
  ctx.prefix = matchedPrefix;
  if (ctx.prefix) {
    const withoutPrefix = text.slice(ctx.prefix.length).trim();
    const parts =
      withoutPrefix
        .match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g)
        ?.map(p => p.replaceAll(/^["']|["']$/g, "")) ?? [];
    ctx.cmd = parts[0] ? plainCaps(parts[0]).toLowerCase() : null;
    ctx.command = ctx.cmd;
    ctx.args = parts.slice(1);
    ctx.query = withoutPrefix.slice((parts[0] ?? "").length).trim();
  } else {
    const parts =
      text.match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g)?.map(p => p.replaceAll(/^["']|["']$/g, "")) ??
      [];
    ctx.cmd = parts[0]?.toLowerCase() ?? null;
    ctx.command = ctx.cmd;
    ctx.args = parts.slice(1);
    ctx.query = text.slice((parts[0] ?? "").length).trim();
  }
  app.caches.groupMeta ||= new Map();
  ctx.groupMetadata = async () => {
    if (!ctx.isGroup) return null;
    const now = Date.now();
    if (app.caches.groupMeta.has(ctx.chat)) {
      const cached = app.caches.groupMeta.get(ctx.chat);
      if (now - cached.time < 1e4) return cached.data;
    }
    try {
      const metadata = await sock.groupMetadata(ctx.chat);
      if (metadata) {
        app.caches.groupMeta.set(ctx.chat, {
          data: metadata,
          time: now
        });
        return metadata;
      }
    } catch {
      return null;
    }
    return null;
  };
  ctx.getAdminStatus = async () => {
    if (!ctx.isGroup) {
      return {
        isAdmin: false,
        isBotAdmin: false,
        participants: [],
        admins: []
      };
    }
    const meta = await ctx.groupMetadata();
    const participants = meta?.participants ?? [];
    const adminParticipants = participants.filter(
      p => p.admin === "admin" || p.admin === "superadmin"
    );
    const rawBotLid =
      botLid || (sock?.authState?.creds?.me?.lid ? decodeJid(sock.authState.creds.me.lid) : null);
    const botIdentities = new Set(
      [
        decodeJid(botId),
        rawBotLid,
        botNumber ? `${botNumber}@s.whatsapp.net` : null,
        sock?.user?.id ? decodeJid(sock.user.id) : null,
        sock?.user?.lid ? decodeJid(sock.user.lid) : null
      ].filter(Boolean)
    );
    const senderIdentities = new Set(
      [
        decodeJid(ctx.sender),
        decodeJid(ctx.senderAlt),
        ctx.userPhoneJid ? decodeJid(ctx.userPhoneJid) : null,
        ctx.senderNumber ? `${ctx.senderNumber}@s.whatsapp.net` : null
      ].filter(Boolean)
    );
    const admins = [];
    let isBotAdmin = false;
    let isAdmin = false;
    for (const p of adminParticipants) {
      const pJid = decodeJid(p.id || p.jid);
      const pLid = p.lid ? decodeJid(p.lid) : null;
      const pPhone = p.phoneNumber ? `${p.phoneNumber.replaceAll(/\D/g, "")}@s.whatsapp.net` : null;
      const pAllIdentities = [pJid, pLid, pPhone].filter(Boolean);
      let realJid = pJid;
      if (realJid.endsWith("@lid") && typeof lidToPn === "function") {
        realJid = await lidToPn(realJid, sock, null, participants);
      }
      admins.push(realJid);
      isBotAdmin ||= pAllIdentities.some(
        id => botIdentities.has(id) || sameUser(id, botId) || (rawBotLid && sameUser(id, rawBotLid))
      );
      isAdmin ||= pAllIdentities.some(id => senderIdentities.has(id) || sameUser(id, ctx.sender));
    }
    ctx.isAdmin = isAdmin;
    ctx.isBotAdmin = isBotAdmin;
    ctx.participants = participants;
    ctx.groupAdmins = admins;
    return {
      isAdmin,
      isBotAdmin,
      participants,
      admins
    };
  };
  ctx.isAdmin = false;
  ctx.isBotAdmin = false;
  ctx.participants = [];
  ctx.groupAdmins = [];
  if (ctx.isGroup) {
    try {
      await ctx.getAdminStatus();
    } catch {}
  }
  ctx.sendMessage = (targetJidOrContent, contentOrOptions = {}, maybeOptions = {}) => {
    if (typeof targetJidOrContent === "string") {
      return sendSafe(sock, targetJidOrContent, contentOrOptions, maybeOptions);
    }
    return sendSafe(sock, ctx.id, targetJidOrContent, contentOrOptions);
  };
  ctx.client = sock.client;
  ctx.zapo = sock.client;
  ctx.conn = sock;
  ctx.reply = (text, options = {}) => {
    if (typeof options === "number")
      options = {
        duration: options
      };
    options = oneId(options);
    const targetChat =
      !ctx.isGroup && ctx.chat?.endsWith("@lid")
        ? ctx.sender?.endsWith("@s.whatsapp.net")
          ? ctx.sender
          : ctx.chat
        : ctx.chat;
    const cleanText = typeof text === "string" ? text : text?.text || JSON.stringify(text);
    const detectedMentions = typeof parseMention === "function" ? parseMention(cleanText) : [];
    const mentions = [
      ...detectedMentions,
      ...(Array.isArray(options.mentions) ? options.mentions : []),
      ...(Array.isArray(options.mentionedJid) ? options.mentionedJid : []),
      ...(Array.isArray(options.contextInfo?.mentionedJid) ? options.contextInfo.mentionedJid : [])
    ].filter(Boolean);
    const uniqueMentions = [...new Set(mentions.map(j => decodeJid(j)))];
    const rawQuoted = options.quoted ?? (msg?.key ? msg : undefined);
    const safeQuoted = cleanQuoted(rawQuoted, targetChat);
    const plain = () => sendSafe(
      sock,
      targetChat,
      {
        text: cleanText,
        mentions: uniqueMentions,
        ...options
      },
      {
        quoted: safeQuoted,
        mentions: uniqueMentions,
        ...options
      }
    );
    const first =
      typeof sock.sendRichFromObject === "function" && !options.inapp && canRich(cleanText, options, uniqueMentions)
        ? Promise.resolve()
            .then(() => sock.sendRichFromObject(targetChat, toRich(cleanText), {
              quoted: safeQuoted,
              messageId: options.messageId
            }))
            .catch(err => {
              console.warn("[reply] AIRich gagal, kirim teks biasa:", err?.message || err);
              return plain();
            })
        : plain();
    return first.catch(err => {
      console.log(
        chalk.yellow("[reply] kirim dengan quote gagal, ulang tanpa quote:"),
        err?.message || err
      );
      return sendSafe(sock, targetChat, {
        text: cleanText,
        mentions: uniqueMentions,
        ...options
      });
    });
  };
  // Template balasan standar: ctx.ok / fail / warn / info / usage / wait (gaya diatur lewat .settemplate)
  for (const kind of Object.keys(template.KINDS))
    ctx[kind] = (text, options = {}) => {
      if (kind === "fail") ctx._failedReply = true; // dipakai penutup reaksi (jangan ✅ setelah gagal)
      return ctx.reply(template.render(kind, text), options);
    };
  // ctx.wait mengikuti pengaturan Reaksi & Loading: react → reaksi ⏳ · edit → pesan loading ber-bar · off → senyap.
  // Paksa pesan teks lama: ctx.wait("teks", { message: true }).
  {
    const waitText = ctx.wait;
    ctx._waitText = waitText;
    ctx.wait = (text, options = {}) => {
      if (options?.message === true) return waitText(text, options);
      return ctx.react("⏳");
    };
  }
  ctx.react = (emoji, key = null) => {
    const k = loading.reactionKey(emoji);
    if (k && !loading.WAIT_KEYS.includes(k)) ctx._finalReaction = k; // handler (mode otomatis) tidak menimpa hasil akhir yang sudah diberi plugin
    if (loading.getReactions().mode === "off" && emoji !== "") return Promise.resolve(null); // mode mati: tak ada reaksi
    // Mode "normal" (pesan tunggu tetap) / "timed" (pesan tunggu dihapus setelah durasi lewat ctx.deleteAfter)
    {
      const rm = loading.getReactions();
      if ((rm.mode === "normal" || rm.mode === "timed") && k && !key) {
        if (loading.WAIT_KEYS.includes(k)) {
          if (!ctx._waitMsg)
            ctx._waitMsg = Promise.resolve(ctx._waitText(`${rm.wait ?? "⏳"} ${rm.loading?.text ?? "Sedang memproses"}…`, {})).catch(() => null);
          return Promise.resolve(null);
        }
        if (rm.mode === "timed" && ctx._waitMsg) {
          const p = ctx._waitMsg;
          ctx._waitMsg = null;
          return p.then(m => {
            if (m?.key) ctx.deleteAfter(m, rm.loading?.deleteAfter || 3000);
            return null;
          });
        }
        return Promise.resolve(null);
      }
    }
    // Mode "edit": status pada pesan perintah diganti pesan loading yang di-edit (core/loading.js)
    if (k && !key && loading.getReactions().mode === "edit") {
      if (loading.WAIT_KEYS.includes(k)) {
        loading.startLoading(ctx, k);
        return Promise.resolve(null);
      }
      if (ctx._loader) return loading.finishLoading(ctx, k).then(() => null); // loading sudah dipakai: tutup, tak ada reaksi
    }
    return ctx._react(emoji, key);
  };
  ctx._react = (emoji, key = null) =>
    sendSafe(sock, ctx.chat, {
      react: {
        text: emoji,
        key: key || msg.key
      }
    }).catch(() => null);
  ctx.delete = (customKey = null) =>
    sendSafe(sock, ctx.chat, {
      delete: customKey || msg.key
    }).catch(() => null);
  ctx.edit = (text, options = {}) =>
    sendSafe(sock, ctx.chat, {
      text,
      edit: msg.key,
      ...options
    });
  ctx.forward = (jid, options = {}) =>
    sendSafe(sock, jid, {
      forward: msg,
      ...options
    });
  // ── Helper modern (zapo): kirim media/ketik/baca/target kutipan, semuanya lewat satu jalur kirim ──
  function sendMedia(kind, src, caption, options = {}) {
    const body =
      typeof src === "string" && /^https?:\/\//i.test(src)
        ? { url: src }
        : Buffer.isBuffer(src)
          ? src
          : { url: src };
    const content = {
      [kind]: body,
      ...(caption ? { caption } : {}),
      ...(options.mimetype ? { mimetype: options.mimetype } : {}),
      ...(options.fileName ? { fileName: options.fileName } : {})
    };
    const quoted = cleanQuoted(options.quoted ?? (msg?.key ? msg : undefined), ctx.chat);
    // Tipe pengiriman media (web › Gaya Respons › Media): normal | annotation | rich. Opsi `mediaMode` menimpa.
    if (kind !== "sticker" && options.__plainMedia !== true && !options.viewOnce) {
      const rs = customMod.getRespond();
      const key = String(ctx.command || ctx.cmd || "").toLowerCase();
      const mm = options.mediaMode in rs.modes ? options.mediaMode : rs.mediaPlugins[key] || rs.media;
      if (mm === "rich") {
        return sendUnified(sock, ctx.chat, {
          text: caption || undefined,
          items: [{ src: body.url ?? body, type: kind, mimetype: options.mimetype, name: options.fileName }],
          quoted
        }).catch(() => sendMedia(kind, src, caption, { ...options, __plainMedia: true }));
      }
      if (mm === "annotation" && (kind === "image" || kind === "video") && !options.annotations) {
        options = {
          ...options,
          annotations: [musicNote({ title: ctx.command || "Media", author: app.config?.name })]
        };
        content.annotations = options.annotations;
      }
    }
    return sendSafe(sock, ctx.chat, content, {
      quoted,
      ...options
    });
  }
  ctx.replyImage = (src, caption = "", options = {}) => sendMedia("image", src, caption, options);
  ctx.replyVideo = (src, caption = "", options = {}) => sendMedia("video", src, caption, options);
  ctx.replyAudio = (src, options = {}) =>
    sendMedia("audio", src, "", { mimetype: "audio/mpeg", ...options });
  ctx.replyDocument = (src, fileName = "file", caption = "", options = {}) =>
    sendMedia("document", src, caption, {
      fileName,
      mimetype: "application/octet-stream",
      ...options
    });
  ctx.replySticker = (src, options = {}) => sendMedia("sticker", src, "", options);
  // Sekali lihat lewat jalur zapo (options.viewOnce → wrapAsViewOnce): image | video | audio. ctx.replyViewOnce("image", src, caption)
  ctx.replyViewOnce = (kind, src, caption = "", options = {}) => {
    if (!["image", "video", "audio"].includes(kind)) throw new Error("View Once hanya untuk image / video / audio");
    return sendMedia(kind, src, caption, { ...options, viewOnce: true });
  };
  ctx.sendFile = (src, fileName = "file", caption = "", options = {}) => {
    const mime =
      options.mimetype ||
      (/\.(jpe?g|png|gif)$/i.test(fileName)
        ? "image"
        : /\.(mp4|mkv|webm|mov)$/i.test(fileName)
          ? "video"
          : /\.(mp3|m4a|ogg|opus|wav)$/i.test(fileName)
            ? "audio"
            : /\.webp$/i.test(fileName)
              ? "sticker"
              : "document");
    return mime === "document" || mime.includes("/")
      ? ctx.send.doc(src, fileName, caption, options)
      : sendMedia(mime, src, caption, options);
  };
  ctx.typing = (state = "composing") => sock.sendPresenceUpdate(state, ctx.chat).catch(() => {}); // composing | recording | paused
  ctx.markRead = () =>
    msg?.key ? sock.readMessages([msg.key]).catch(() => {}) : Promise.resolve();
  ctx.pin = (key = ctx.key, durationSecs = 86400) =>
    sock.sendMessage(ctx.chat, { pin: key, durationSecs });
  ctx.unpin = (key = ctx.key) => sock.sendMessage(ctx.chat, { unpin: key });
  ctx.keep = (key = ctx.key) => sock.sendMessage(ctx.chat, { keep: key });
  ctx.sendEvent = (event, options = {}) => sock.sendMessage(ctx.chat, { event }, options);
  ctx.isPrivate = !ctx.isGroup;
  ctx.q = ctx.quoted || ctx; // target praktis: pesan yang dibalas, atau pesan itu sendiri
  ctx.sendPoll = async (name = "", values = [], options = {}) => {
    const targetJid = decodeJid(options.jid || ctx.chat);
    const hasImage =
      Array.isArray(values) &&
      values.some(v => v && typeof v === "object" && (v.image || v.imageMessage));
    if (hasImage && typeof sock.sendImagePoll === "function") {
      return await sock.sendImagePoll(
        targetJid,
        {
          name,
          selectableCount: options.selectableCount || 1,
          values
        },
        {
          quoted: options.quoted || (msg?.key ? msg : undefined),
          ...options
        }
      );
    }
    try {
      const pollBuilder = new Poll(sock);
      pollBuilder.setName(name);
      const pollValues = Array.isArray(values)
        ? values
            .map(v => (typeof v === "string" ? v : String(v.optionName || v.name || v)))
            .filter(Boolean)
        : [String(values)];
      pollBuilder.addOptions(pollValues);
      if (options.selectableCount !== undefined) {
        pollBuilder.setSelectable(Number(options.selectableCount));
      }
      if (options.hideParticipantName) pollBuilder.setHideVoter(true); // suara anonim
      if (options.allowAddOption) pollBuilder.setCanAddOption(true); // peserta boleh menambah opsi
      if (options.endDate) pollBuilder.setEndDate(options.endDate); // Date | epoch ms: poll otomatis ditutup
      if (options.quiz) pollBuilder.setQuiz(String(options.quiz)); // nama opsi yang benar → mode kuis
      if (options.announcement) pollBuilder.setAnnouncementGroup(true);
      return await pollBuilder.send(targetJid, {
        quoted: options.quoted || (msg?.key ? msg : undefined),
        ...options
      });
    } catch {
      return await sendSafe(
        sock,
        targetJid,
        {
          poll: {
            name,
            values: Array.isArray(values)
              ? values.map(v => (typeof v === "string" ? v : String(v.optionName || v.name || v)))
              : [String(values)],
            selectableCount: options.selectableCount || 1,
            toAnnouncementGroup: options.toAnnouncementGroup || false
          }
        },
        {
          quoted: options.quoted || (msg?.key ? msg : undefined),
          ...options
        }
      );
    }
  };
  /** Poll dengan gambar: WhatsApp tidak punya header gambar pada poll, jadi gambar dikirim lebih dulu lalu poll di-reply ke gambar itu.
   *  options.commands=true → opsi "Label|.perintah" dijalankan saat dipilih (ctx.pollMenu). */
  // Poll bergambar: gambar (Buffer | URL | array → album) dikirim dulu, poll membalas gambar itu.
  // Opsi poll: selectableCount, commands, hideParticipantName, allowAddOption, endDate, quiz, announcement.
  ctx.sendPollImage = async (image, name, values = [], options = {}) => {
    const one = i => (Buffer.isBuffer(i) ? i : typeof i === "string" ? { url: i } : i);
    const list = (Array.isArray(image) ? image : [image]).filter(Boolean);
    let img;
    if (list.length > 1 && typeof sock.album === "function")
      img = await sock.album(
        ctx.chat,
        list.map(i => ({ image: one(i) })),
        { quoted: msg, caption: options.caption ?? name }
      );
    else
      img = await sendSafe(
        sock,
        ctx.chat,
        { image: one(list[0]), caption: options.caption ?? name },
        { quoted: msg }
      );
    const { commands, caption, ...pollOpts } = options;
    const opts = { quoted: img?.key ? img : msg, selectableCount: 1, ...pollOpts };
    const poll = commands
      ? await ctx.pollMenu(name, values, opts)
      : await ctx.send.poll(name, values, opts);
    return { image: img, poll };
  };
  /** Poll yang pilihannya menjalankan perintah: options = ["Label|.perintah", "Label"|{ label, cmd }]. Suara dibaca handler → dieksekusi. */
  ctx.pollMenu = async (name = "Menu", options = [], opts = {}) => {
    const map = {};
    const labels = options
      .map(o => {
        const [label, cmd] =
          typeof o === "string"
            ? o.includes("|")
              ? [o.slice(0, o.indexOf("|")), o.slice(o.indexOf("|") + 1)]
              : [o, o]
            : [o.label || o.title || o.cmd, o.cmd || o.id || o.label];
        map[String(label).trim()] = String(cmd).trim();
        return String(label).trim().slice(0, 100);
      })
      .slice(0, 12);
    const sent = await ctx.send.poll(name, labels, { selectableCount: 1, ...opts });
    const id = sent?.key?.id || sent?.id;
    if (id) {
      // didaftarkan ke mekanisme poll-res (before-handler): memilih opsi → perintahnya dieksekusi
      (app.sessions.pollMappings ||= {})[id] = {
        chatId: ctx.chat,
        options: Object.entries(map).map(([name, cmd]) => ({ name, cmd }))
      };
      app.caches.pollCmds.set(id, map);
    }
    return sent;
  };
  ctx.sendPayment = async (amount = 1e4, currency = "IDR", note = "Payment Note", options = {}) => {
    const jid = decodeJid(options.jid || ctx.chat);
    const userJid = sock.user?.id ? decodeJid(sock.user.id) : (sock.user?.jid ?? "");
    let backgroundFile = undefined;
    if (options.image) {
      backgroundFile = Buffer.isBuffer(options.image)
        ? options.image
        : {
            url: options.image
          };
    }
    const messageContent = proto.Message.fromObject({
      requestPaymentMessage: {
        amount: {
          currencyCode: currency,
          offset: 0,
          value: amount
        },
        expiryTimestamp: 0,
        amount1000: Math.floor(amount * 1e3),
        currencyCodeIso4217: currency,
        requestFrom: options.from || "13135550002@s.whatsapp.net",
        noteMessage: {
          extendedTextMessage: {
            text: note
          }
        },
        background: backgroundFile
      }
    });
    const messager = await buildMsg(jid, messageContent, {
      userJid,
      quoted: options.quoted || (msg?.key ? msg : undefined),
      upload: sock?.waUploadToServer || sock?.waUp,
      ephemeralExpiration: WA_DEFAULT_EPHEMERAL,
      ...options
    });
    await relayUi(sock, jid, messager.message, {
      messageId: messager.key.id,
      ...options
    });
    return messager;
  };
  ctx.sendEvent = async (
    name = "acara",
    description = "acara iya",
    joinLink = "https://call.whatsapp.com/voice/lRW39aOiDh96wmNtLouWyC",
    options = {}
  ) => {
    const jid = decodeJid(options.jid || ctx.chat || ctx.id);
    const nowInSeconds = Math.floor(Date.now() / 1e3);
    const messageContent = proto.Message.fromObject({
      viewOnceMessage: {
        message: {
          messageContextInfo: {},
          eventMessage: {
            isCanceled: Boolean(options.isCanceled || false),
            name: String(name || "acara"),
            description: String(description || "acara iya"),
            joinLink: String(joinLink || "https://call.whatsapp.com/voice/lRW39aOiDh96wmNtLouWyC"),
            startTime: String(options.startTime || nowInSeconds + 3600),
            endTime: String(options.endTime || nowInSeconds + 10800),
            extraGuestsAllowed: options.extraGuestsAllowed !== false,
            isScheduleCall: Boolean(options.isScheduleCall || false),
            hasReminder: options.hasReminder !== false,
            reminderOffsetSec: String(options.reminderOffsetSec || 3600),
            contextInfo: {
              ...options.contextInfo
            }
          }
        }
      }
    });
    const msgEvent = await buildMsg(jid, messageContent, {
      quoted: options.quoted || (msg?.key ? msg : undefined),
      ephemeralExpiration: WA_DEFAULT_EPHEMERAL,
      ...options
    });
    await relayUi(sock, jid, msgEvent.message, {
      messageId: msgEvent.key.id,
      ...options
    });
    return msgEvent;
  };
  ctx.ctaButton = () => new Button(sock).setJid(ctx.chat);
  ctx.button = () => new Button(sock).setJid(ctx.chat);
  ctx.buttonV2 = () => new ButtonV2(sock);
  ctx.aiRich = () => new AIRich(sock); // alias lama dari ctx.rich()
  ctx.carousel = () => new CustomCarousel(sock);
  ctx.card = () => new Button(sock);
  ctx.poll = () => new Poll(sock);
  ctx.a2ui = (options = {}) => new A2UI(options);
  ctx.fmt = fmt; // ctx.fmt.bold / italic / strike / code / mono / quote / list / numbered
  // ctx.album([{ image }, { video }]) → kirim album ke chat ini
  ctx.album = (items, o = {}) => sock.album(ctx.chat, items, { quoted: msg, ...o });
  ctx.event = () => (typeof sock.event === "function" ? sock.event() : null);
  ctx.payment = () => (typeof sock.payment === "function" ? sock.payment() : null);
  ctx.order = () => (typeof sock.order === "function" ? sock.order() : null);
  ctx.sendGroupStatus = async (content, options = {}) => {
    return await sock.sendMessage(
      ctx.chat,
      {
        groupStatus: content
      },
      options
    );
  };
  ctx.sendStatusMentions = async (content, targetJids = []) => {
    if (typeof sock.sendStatusMentions === "function") {
      return await sock.sendStatusMentions(content, targetJids);
    }
    return await sock.sendMessage("status@broadcast", content, {
      statusJidList: targetJids
    });
  };
  ctx.sendA2UI = async (a2uiInstance, options = {}) => {
    const targetChat = options.jid || ctx.chat;
    const finalQuoted = options.quoted ?? (msg?.key ? msg : undefined);
    return await sendA2UIWidget(sock, targetChat, {
      a2ui: a2uiInstance,
      quoted: finalQuoted,
      ...options
    });
  };
  ctx.requestContact = async (body = "Harap bagikan informasi kontak kamu", options = {}) => {
    const jid = decodeJid(options.jid || ctx.chat || ctx.id);
    const btn = new Button(sock);
    btn.setBody(String(body));
    if (options.footer) btn.setFooter(options.footer);
    if (options.title) btn.setTitle(options.title);
    if (options.subtitle) btn.setSubtitle(options.subtitle);
    btn.addButton("request_contact_info", "{}");
    if (options.contextInfo) btn.setContextInfo(options.contextInfo);
    return await btn.send(jid, {
      quoted: options.quoted || (msg?.key ? msg : undefined),
      ...options
    });
  };
  ctx.sendButtonsMessage = async (params = {}) => {
    const jid = decodeJid(params.jid || ctx.chat);
    const btnV2 = new ButtonV2(sock);
    if (params.text || params.contentText) btnV2.setBody(params.text || params.contentText);
    if (params.footer || params.footerText)
      btnV2.setFooter(params.footer || params.footerText || app.config?.footer || "");
    if (params.locationMessage) {
      await btnV2.setLocation(
        params.locationMessage.jpegThumbnail || params.locationMessage.thumbnail,
        params.locationMessage.name,
        params.locationMessage.address
      );
    } else if (params.imageMessage || params.image) {
      btnV2.setImage(params.imageMessage || params.image);
    } else if (params.videoMessage || params.video) {
      btnV2.setVideo(params.videoMessage || params.video);
    } else if (params.documentMessage || params.document) {
      btnV2.setDocument(params.documentMessage || params.document);
    }
    for (const b of params.buttons ?? []) {
      if (b.buttonId && b.buttonText) {
        btnV2.addRawButton(b);
      } else {
        btnV2.addButton(b.display_text || b.displayText || b.text || "Klik", b.id || b.buttonId);
      }
    }
    if (params.contextInfo) btnV2.setContextInfo(params.contextInfo);
    return await btnV2.send(jid, {
      quoted: params.quoted || (msg?.key ? msg : undefined),
      ...params
    });
  };
  ctx.sendButtonLocation = async (
    title,
    text,
    footer,
    location = {},
    buttons = [],
    options = {}
  ) => {
    const jid = decodeJid(options.jid || ctx.chat);
    const btnV2 = new ButtonV2(sock);
    btnV2.setBody(text);
    btnV2.setFooter(footer);
    await btnV2.setLocation(
      location.thumbnail ||
        location.image ||
        location.thumb ||
        location.jpegThumbnail ||
        location.thumbnailUrl,
      location.name || title || app.config?.name || "Location Card",
      location.address || `📍 ${new Date().toLocaleDateString("id-ID")}`
    );
    // keepThumb: pertahankan thumbnail lebar (tanpa dikecilkan jadi 150x150)
    if (options.keepThumb && Buffer.isBuffer(btnV2._image)) btnV2._rawThumb = btnV2._image;
    if (options.noStyle) btnV2._noStyle = true;
    // dua format diterima: buttonsMessage ({buttonId, buttonText, type, nativeFlowInfo}) dan native flow ({name, buttonParamsJson})
    let needsCta = false;
    for (const b of buttons ?? []) {
      if (b.name && !b.buttonText) {
        const p = parseParams(b.buttonParamsJson ?? b.params ?? {}) ?? {};
        if (b.name === "quick_reply") {
          btnV2.addButton(p.display_text || "Klik", p.id);
          continue;
        }
        if (b.name !== "single_select") needsCta = true; // url/salin/telepon tidak ada di buttonsMessage
        btnV2.addRawButton({
          buttonId: p.id || `${b.name}_${btnV2._buttons.length}`,
          buttonText: { displayText: p.display_text || p.title || "Pilih" },
          type: 2,
          nativeFlowInfo: { name: b.name, paramsJson: JSON.stringify(p) }
        });
      } else if (b.nativeFlowInfo || (b.buttonId && b.buttonText)) {
        btnV2.addRawButton(b);
      } else {
        btnV2.addButton(
          b.display_text || b.displayText || b.text || b.title || "Klik",
          b.id || b.buttonId
        );
      }
    }
    if (options.contextInfo) btnV2.setContextInfo(options.contextInfo);
    return await btnV2.send(jid, {
      quoted: options.quoted || (msg?.key ? msg : undefined),
      ...options,
      ...(needsCta ? { buttonFormat: "cta" } : {})
    });
  };
  ctx.sendCta = async (body = "", footer = "", buttons = [], options = {}, retries = 2) => {
    options = oneId(options);
    const rawJid = options.jid || ctx.chat || ctx.id;
    let jid = decodeJid(rawJid);
    if (
      !ctx.isGroup &&
      jid?.endsWith("@lid") &&
      ctx.userPhoneJid &&
      !ctx.userPhoneJid.endsWith("@lid")
    ) {
      jid = ctx.userPhoneJid;
    }
    // Tipe tombol per fitur: list (satu daftar) · type (sesuai tulisan plugin) · legacy (buttonsMessage asli).
    // Urutan: opsi pengiriman → .btntype (db) → plugin.buttons → config.buttons.plugins/categories → config.buttons.mode
    const cmdKey = String(ctx.command || ctx.cmd || "").toLowerCase();
    const cmdObj = app.runtime?.loader?.commandMap?.get(cmdKey);
    customMod.applyButtons();
    const bcfg = app.config?.buttons ?? {};
    const explicitMode =
      options.buttonType ??
      app.db?.buttonTypes?.[cmdKey] ??
      cmdObj?.buttons ??
      bcfg.plugins?.[cmdKey] ??
      bcfg.categories?.[cmdObj?.category];
    const bmode = ["list", "type", "legacy"].includes(explicitMode) ? explicitMode : undefined;
    // pilihan per perintah mengalahkan format global (.tema tombol)
    if (explicitMode === "cta" || explicitMode === "legacy") options = { ...options, buttonFormat: explicitMode };
    if (bmode) options = { ...options, buttonMode: bmode };
    if (bmode === "legacy") {
      const lb = buttonsMod.toLegacy(buttons);
      if (lb) {
        const m = options.media || options.image || options.video || options.document;
        const kind = options.video || /video/i.test(options.mime ?? "") ? "video" : options.document ? "document" : "image";
        return await ctx.sendButtonsMessage({
          jid,
          text: body,
          footer,
          ...(m ? { [kind]: m } : {}),
          buttonFormat: "legacy",
          buttons: lb.map(x => ({ displayText: x.text, id: x.id })),
          quoted: options.quoted,
          contextInfo: options.contextInfo
        });
      }
    }
    // daftar yang sudah ada di tombol pilihan tidak ditulis ulang di teks
    if (options.buttonFormat !== "legacy" && options.keepList !== true) body = dropListedRows(body, buttons);
    // RPG/Game: pesan diringkas ala level up (teks pendek, satu daftar pilihan)
    if (!bmode && options.__compacted !== true && compactEnabled(app.config ?? {}, options)) {
      const c = compactCta(body, buttons, options);
      body = c.body;
      buttons = c.buttons;
      options = { ...c.options, __compacted: true };
    }
    // penempatan teks tombol: diatur dari web (Pengaturan → Teks tombol), bisa per perintah
    if (options.__textPlaced !== true) {
      const cfg = app.config ?? {};
      const mode = cfg.buttonTextCmd?.[String(ctx.command || ctx.cmd || "").toLowerCase()] || cfg.buttonText;
      const placed = placeButtonText(mode, body, footer, options);
      body = placed.body;
      footer = placed.footer;
      options = { ...options, __textPlaced: true };
    }
    // footer bawaan bot diganti footer khas template yang aktif
    const packFooter = customMod.store().packFooter;
    if (packFooter && (!footer || footer === app.config?.footer || footer === brand.brandFooter())) footer = packFooter;
    const richSpec = options.inapp ? null : richMod.ctaToSpec(body, footer, buttons, options);
    if (richSpec) {
      const sent = await richMod.sendRich(AIRich, sock, jid, richSpec, {
        quoted: cleanQuoted(options.quoted || (msg?.key ? msg : undefined), jid),
        contextInfo: options.contextInfo
      });
      if (sent) return sent;
    }
    try {
      const btn = new Button(sock);
      if (body) btn.setBody(String(body));
      if (footer) btn.setFooter(String(footer));
      if (options.title || options.header)
        btn.setTitle(String(options.title || options.header || ""));
      if (options.subtitle) btn.setSubtitle(String(options.subtitle ?? ""));
      const loc = options.locationMessage || options.location;
      if (loc && typeof loc === "object") {
        await btn.setLocation(
          loc.jpegThumbnail || loc.thumbnail || loc.image || loc.thumb || loc.thumbnailUrl,
          loc.name || options.title || "",
          loc.address ?? ""
        );
      } else if (options.media || options.image || options.video || options.document) {
        const mediaTarget = options.media || options.image || options.video || options.document;
        const isVideo =
          options.video || options.mediaType === "video" || /video/i.test(options.mime ?? "");
        const isDocument =
          options.document ||
          options.mediaType === "document" ||
          /document|pdf/i.test(options.mime ?? "");
        // mediaOpts: opsi tambahan node media header (mis. { gifPlayback: true } video GIF, { annotations } chip musik)
        if (isDocument) btn.setDocument(mediaTarget, options.docOpts ?? {});
        else if (isVideo) btn.setVideo(mediaTarget, options.mediaOpts ?? {});
        else btn.setImage(mediaTarget, options.mediaOpts ?? {});
      }
      // bottom_sheet dari plugin dihormati (daftar di dalam daftar) kecuali app.config.buttons.sheet === false
      // bottom_sheet dari game (Bantuan/Menyerah) hanya dipertahankan bila tombolnya banyak; 1–3 tombol tetap mendatar
      const quickCount = (Array.isArray(buttons) ? buttons : []).filter(x => x && (x.name === "quick_reply" || x.name === undefined || Array.isArray(x))).length;
      const hasSurrender = (Array.isArray(buttons) ? buttons : []).some(x => /nyerah|surrender/i.test(x?.buttonParamsJson ?? JSON.stringify(x ?? "")));
      const keepSheet = app.config?.buttons?.sheet !== false && Boolean(options.params?.bottom_sheet) && quickCount > 3 && !hasSurrender;
      if (options.params?.bottom_sheet && !keepSheet) {
        const { bottom_sheet: _bs, ...restParams } = options.params;
        options = { ...options, params: Object.keys(restParams).length ? restParams : undefined };
      }
      applyButtons(btn, buttons, {
        sheet: keepSheet,
        mode: options.buttonMode,
        raw: options.rawButtons === true // true: tombol dikirim apa adanya (tanpa dilipat / digabung)
      });
      if (options.product) await btn.setProduct(options.product);
      if (options.inapp) btn.addInApp(options.inapp === true ? {} : options.inapp);
      if (options.params) btn.setParams(options.params);
      const autoDetected =
        typeof parseMention === "function" ? parseMention(`${body} ${footer}`) : [];
      const ctaMentions = [
        ...autoDetected,
        ...(Array.isArray(options.mentions) ? options.mentions : []),
        ...(Array.isArray(options.mentionedJid) ? options.mentionedJid : []),
        ...(Array.isArray(options.contextInfo?.mentionedJid)
          ? options.contextInfo.mentionedJid
          : [])
      ].filter(Boolean);
      const uniqueCtaMentions = [...new Set(ctaMentions.map(j => decodeJid(j)))];
      const ctaContextInfo = {
        ...(options.contextInfo ?? {}),
        mentionedJid: uniqueCtaMentions
      };
      btn.setContextInfo(ctaContextInfo);
      // Kutipan pada kartu bertombol diatur app.config.cardQuote (atau per pesan dengan { quote: true }).
      // kutipan yang diberikan pemanggil (mis. fake quoted menu) selalu dipakai, kecuali { quote: false }
      const wantQuote =
        options.quote !== false && (options.quote === true || Boolean(options.quoted) || app.config?.cardQuote !== false);
      // mode .setquote fake/random juga berlaku untuk pesan bertombol
      const targetQuoted = wantQuote
        ? cleanQuoted(customMod.resolveQuote(options.quoted || (msg?.key ? msg : undefined), jid), jid)
        : undefined;
      const { quote: _q, quoted: _qq, ...sendOpts } = options;
      return await btn.send(jid, {
        ...(targetQuoted ? { quoted: targetQuoted } : {}),
        ...sendOpts
      });
    } catch (err) {
      const errorMsg = String(err?.message ?? "").toLowerCase();
      const statusCode = err?.output?.statusCode || err?.status;
      if (
        retries > 0 &&
        (statusCode === 428 ||
          statusCode === 499 ||
          statusCode === 515 ||
          errorMsg.includes("closed") ||
          errorMsg.includes("precondition"))
      ) {
        await sleep(500);
        return await ctx.send.cta(body, footer, buttons, options, retries - 1);
      }
      console.error(chalk.red("[sendCta Error / Connection Issue]"), err?.message || err);
      // gagal unggah media header (status 400 / aborted / timeout) → kirim ulang tombolnya TANPA media sebelum turun ke teks polos
      if (
        retries >= 0 &&
        !options.__noMedia &&
        (options.media || options.image || options.video || options.document) &&
        /upload|abort|timeout|timed out|status 4\d\d|status 5\d\d|fetch failed/i.test(errorMsg)
      ) {
        try {
          const { media, image, video, document, mediaOpts, docOpts, ...rest } = options;
          return await ctx.send.cta(body, footer, buttons, { ...rest, __noMedia: true }, 0);
        } catch {}
      }
      try {
        const fallbackMentions =
          typeof parseMention === "function" ? parseMention(String(body || "")) : [];
        const fallbackQuoted = cleanQuoted(options.quoted || (msg?.key ? msg : undefined), jid);
        return await sock.sendMessage(
          jid,
          {
            text: `${options.title ? `*〔 ${options.title} 〕*\n\n` : ""}${body}\n\n_${footer}_`,
            mentions: fallbackMentions,
            contextInfo: {
              mentionedJid: fallbackMentions
            }
          },
          {
            quoted: fallbackQuoted,
            messageId: options.messageId
          }
        );
      } catch {
        return null;
      }
    }
  };
  // Tombol ringkas: ctx.buttons("Pilih:", ["Ya|.ya", "url:Web|https://x.id", "copy:Salin|KODE", "call:Telp|+62812…", "list:Menu|A>Satu=.a,Dua=.b"], { footer, image })
  //   atau ctx.buttons({ text, footer, title, image, buttons: [...] })
  ctx.buttons = (textOrOpts, items, opts = {}) =>
    buttonsMod.sendButtons(ctx, textOrOpts, items, opts);
  ctx.sendButton = async (text = "", footer = "", media = null, buttons = [], options = {}) => {
    return await ctx.send.cta(text, footer, buttons, {
      media,
      ...options
    });
  };
  ctx.sendList = async (
    title = "",
    text = "",
    footer = "",
    buttonText = "Pilih Opsi",
    listSections = [],
    options = {}
  ) => {
    return await ctx.send.list(title, text, footer, null, buttonText, listSections, options);
  };
  ctx.sendLists = async (
    title = "",
    text = "",
    footer = "",
    media = null,
    buttonText = "Pilih Menu",
    listSections = [],
    options = {}
  ) => {
    const rawJid = options.jid || ctx.chat || ctx.id;
    let jid = decodeJid(rawJid);
    if (
      !ctx.isGroup &&
      jid?.endsWith("@lid") &&
      ctx.userPhoneJid &&
      !ctx.userPhoneJid.endsWith("@lid")
    ) {
      jid = ctx.userPhoneJid;
    }
    const btn = new Button(sock);
    if (title) btn.setTitle(title);
    if (text) btn.setBody(text);
    if (footer) btn.setFooter(footer);
    if (media) btn.setImage(media);
    btn.addSelection(buttonText);
    let sections = [];
    if (Array.isArray(listSections?.[0]) && typeof listSections?.[0]?.[0] === "string") {
      sections = listSections.map(section => ({
        title: section?.[0] ?? "",
        rows: (section?.[1] ?? []).map(row => ({
          title: row?.[0] ?? "",
          id: row?.[1] || row?.[0] || "",
          description: row?.[2] ?? ""
        }))
      }));
    } else {
      sections = (listSections ?? []).map(section => ({
        title: section.title ?? "",
        rows: (section.rows ?? []).map(row => ({
          title: row.title || row.id || "",
          id: row.id || row.rowId || row.title || "",
          description: row.description ?? ""
        }))
      }));
    }
    for (const sec of sections) {
      btn.makeSection(sec.title || "Menu");
      for (const row of sec.rows) {
        btn.makeRow("", row.title, row.description, row.id);
      }
    }
    if (options.contextInfo) btn.setContextInfo(options.contextInfo);
    return await btn.send(jid, {
      quoted: options.quoted || (msg?.key ? msg : undefined),
      ...options
    });
  };
  ctx.sendSlide = async (text = "", footer = "", slides = [], options = {}) => {
    const carousel = new CustomCarousel(sock);
    if (text) carousel.setBody(text);
    if (footer) carousel.setFooter(footer);
    for (const item of slides) {
      if (Array.isArray(item)) {
        const [cardBody = "", cardFooter = "", header = "", mediaUrl, buttons = []] = item;
        const card = new Button(sock);
        if (header) card.setTitle(header);
        if (cardBody) card.setBody(cardBody);
        if (cardFooter) card.setFooter(cardFooter);
        if (mediaUrl) card.setImage(mediaUrl);
        else card.setImage("https://telegra.ph/file/0c42ec76100c5c4e9e048.jpg");
        applyButtons(card, buttons);
        const compiled = await card.toCard();
        carousel.addCard(compiled);
      } else if (item instanceof Button || item?.toCard) {
        const compiled = await item.toCard();
        carousel.addCard(compiled);
      } else {
        carousel.addCard(item);
      }
    }
    return await carousel.send(options.jid || ctx.chat, {
      quoted: options.quoted || (msg?.key ? msg : undefined),
      ...options
    });
  };
  ctx.sendCarousel = async (text = "", footer = "", text2 = "", messages = [], options = {}) => {
    if (Array.isArray(messages) && messages.length > 0) {
      const carousel = new CustomCarousel(sock);
      if (text) carousel.setTitle(text);
      if (text2) carousel.setSubtitle(text2);
      if (footer) carousel.setFooter(footer);
      for (const item of messages) {
        if (Array.isArray(item)) {
          const [
            cardText = "",
            cardFooter = "",
            buffer,
            buttons = [],
            copy = [],
            urls = [],
            list = []
          ] = item;
          const card = new Button(sock);
          if (text2) card.setTitle(text2);
          if (cardText) card.setBody(cardText);
          if (cardFooter) card.setFooter(cardFooter);
          if (buffer) card.setImage(buffer);
          else card.setImage("https://telegra.ph/file/0c42ec76100c5c4e9e048.jpg");
          (buttons ?? []).forEach(([btnText, id]) => card.addReply(btnText, id));
          (copy ?? []).forEach(([copyText]) => card.addCopy("Copy", copyText));
          (urls ?? []).forEach(([urlText, url]) => card.addUrl(urlText, url));
          (list ?? []).forEach(([listTitle, sections]) => card.addList(listTitle, sections));
          const compiled = await card.toCard();
          carousel.addCard(compiled);
        } else if (item instanceof Button || item?.toCard) {
          const compiled = await item.toCard();
          carousel.addCard(compiled);
        } else {
          carousel.addCard(item);
        }
      }
      return await carousel.send(options.jid || ctx.chat, {
        quoted: options.quoted || (msg?.key ? msg : undefined),
        ...options
      });
    }
    return null;
  };
  ctx.sendButtonCta = async (messages = [], options = {}) => {
    return await ctx.send.carousel("", "", "", messages, options);
  };
  ctx.sendCode = async (code, language = "javascript", options = {}) => {
    if (typeof language === "object" && language !== null) {
      options = language;
      language = options.language || "javascript";
    }
    let disclaimerText = "";
    let textBefore = "";
    let textAfter = "";
    let customJid = ctx.chat;
    let customQuoted = msg?.key ? msg : undefined;
    if (typeof options === "string") {
      disclaimerText = options;
    } else if (typeof options === "object" && options !== null) {
      disclaimerText = options.disclaimerText || options.disclaimer || options.title || "";
      textBefore = options.textBefore || options.header || "";
      textAfter = options.textAfter || options.footer || "";
      if (options.jid) customJid = options.jid;
      if (options.quoted) customQuoted = options.quoted;
    }
    try {
      const rich = new AIRich(sock);
      if (disclaimerText) rich.setTitle(disclaimerText);
      if (textBefore) rich.addText(textBefore);
      rich.addCode(String(language || "javascript"), String(code || ""));
      if (textAfter) rich.addText(textAfter);
      return await rich.send(customJid, {
        quoted: customQuoted,
        forwarded: options.forwarded !== false,
        ...(typeof options === "object" ? options : {})
      });
    } catch {
      const fallbackText = `${textBefore ? `${textBefore}\n\n` : ""}*\`\`\`${language}\n${code}\n\`\`\`*${textAfter ? `\n\n${textAfter}` : ""}`;
      return await sendSafe(
        sock,
        customJid,
        {
          text: fallbackText
        },
        {
          quoted: customQuoted
        }
      );
    }
  };
  ctx.sendRich = async (params = {}) => {
    const options =
      typeof params === "string"
        ? {
            html: params
          }
        : (params ?? {});
    const {
      title = "Interactive App",
      html = "",
      trustedSources = ["shanks.dev"],
      buttonTitle = "",
      botJid = "867051314767696@bot",
      quoted = null,
      jid = ctx.chat
    } = options;
    // Opsional (htmlPrivate=false): di DM ganti HTML dengan kartu native (options.card)
    // atau berkas .html (document). Bawaan: HTML rich (relay + edit) juga di DM; set runtime.rich.htmlPrivate = false untuk kartu/berkas di DM.
    if (!String(jid).endsWith("@g.us") && app.config?.runtime?.rich?.htmlPrivate === false) {
      try {
        if (options.card) return await ctx.card(options.card, { jid, quoted: quoted || (msg?.key ? msg : undefined) });
        if (html) {
          return await sendSafe(
            sock,
            jid,
            {
              document: Buffer.from(html, "utf8"),
              mimetype: "text/html",
              fileName: `${String(title).replace(/[^\p{L}\p{N} ._-]/gu, "").trim() || "app"}.html`,
              caption: `*${title}*\n_Buka berkas ini di browser (HTML interaktif tidak tampil di chat pribadi)._`
            },
            { quoted: quoted || (msg?.key ? msg : undefined) }
          );
        }
      } catch (e) {
        console.error("[ctx.send.html private]", e?.message || e);
      }
    }
    try {
      const rawPayloadText = (html || title).trim();
      const trusted = options.trustedSources ?? [];
      const displayMessageText =
        buttonTitle || (title ? `\n✨ *${title}*\n` : "\n✨ *Interactive View*\n");
      const rich = new AIRich(sock);
      if (title) rich.setTitle(title);
      rich.addSubmessage({
        messageType: 2,
        messageText: displayMessageText
      });
      rich.addSection(
        richKit.newLayout("Single", {
          __typename: "GenAIaeacdsnwHtmlPrimitive",
          payload: rawPayloadText,
          trusted_sources: trusted
        })
      );
      if (options.contextInfo) rich.setContextInfo(options.contextInfo);
      return await rich.send(jid, {
        quoted: quoted || (msg?.key ? msg : undefined),
        ...options
      });
    } catch (err) {
      console.error("[ctx.send.html Error]:", err?.message || err);
      return await ctx.reply(`*〔 ${title} 〕*\n\n${buttonTitle || html}`);
    }
  };
  // Kartu rich siap pakai: ctx.card({ title, text, fields, table, code, images, tip, suggest, links, ... }).
  ctx.card = async (spec = {}, options = {}) => {
    const sent = await richMod.sendRich(AIRich, sock, options.jid || ctx.chat, spec, {
      quoted: options.quoted || (msg?.key ? msg : undefined),
      contextInfo: options.contextInfo
    });
    if (sent) return sent;
    const lines = [
      spec.title && `*${spec.title}*`,
      spec.text,
      ...(spec.fields ?? []).map(([k, v]) => `◦ *${k}* : ${v}`),
      spec.tip && `_${spec.tip}_`,
      spec.footer && `_${spec.footer}_`
    ];
    return ctx.reply(lines.filter(Boolean).join("\n\n") || "-");
  };
  // Daftar pilihan modern (single_select) untuk SEMUA fitur yang punya opsi:
  //   ctx.pickList("Judul", [{ title, description, id }], { body, footer, button, section, sections, perSection })
  // rows > perSection (bawaan 8) otomatis dibagi ke beberapa bagian; `sections` bisa diisi langsung
  // [{ title, rows }] untuk pengelompokan sendiri. Bila WhatsApp menolak tombol, jatuh ke teks bernomor.
  ctx.pickList = async (title, rows = [], o = {}) => {
    const PER = Math.max(1, Math.min(Number(o.perSection) || 8, 10));
    const mapRow = r => ({
      title: String(r.title ?? "").slice(0, 24),
      description: String(r.description ?? "").slice(0, 72),
      id: String(r.id ?? r.title ?? "")
    });
    // Batas WhatsApp: maksimal 10 bagian, 10 baris per bagian. Bagian yang lebih besar dipecah
    // ("Judul 1", "Judul 2", …) supaya daftar panjang tetap terkirim, bukan ditolak.
    const MAX_SEC = 10;
    const MAX_ROWS = 10;
    let sections = [];
    if (Array.isArray(o.sections) && o.sections.length) {
      for (const sec of o.sections) {
        const all = (sec.rows ?? []).map(mapRow);
        if (!all.length) continue;
        const name = String(sec.title ?? title);
        if (all.length <= MAX_ROWS) {
          sections.push({ title: name.slice(0, 24), rows: all });
          continue;
        }
        const parts = Math.ceil(all.length / MAX_ROWS);
        for (let i = 0; i < parts; i++)
          sections.push({ title: `${name.slice(0, 20)} ${i + 1}`.slice(0, 24), rows: all.slice(i * MAX_ROWS, (i + 1) * MAX_ROWS) });
      }
      if (sections.length > MAX_SEC) {
        console.warn(`[pickList] ${sections.length} bagian melebihi batas WhatsApp (${MAX_SEC}); sisanya dipotong — pakai daftar bertingkat.`);
        sections = sections.slice(0, MAX_SEC);
      }
    }
    if (!sections.length) {
      const list = (rows?.length ? rows : (o.rows ?? [])).slice(0, 100).map(mapRow);
      for (let i = 0; i < list.length; i += PER) {
        const part = list.slice(i, i + PER);
        const label = list.length > PER ? `${(o.section || title).slice(0, 18)} ${i / PER + 1}` : o.section || title;
        sections.push({ title: String(label).slice(0, 24), rows: part });
      }
    }
    if (!sections.some(sec => sec.rows.length)) return ctx.reply(o.body || title);
    const button = {
      name: "single_select",
      buttonParamsJson: JSON.stringify({ title: String(o.button || "Pilih").slice(0, 24), sections })
    };
    try {
      const sent = await ctx.sendCta(o.body || title, o.footer ?? app.config?.footer ?? "", [button], {
        quoted: o.quoted,
        contextInfo: o.contextInfo
      });
      if (sent !== false) return sent;
    } catch (e) {
      console.warn("[pickList] tombol gagal, pakai teks:", e?.message || e);
    }
    const lines = sections.flatMap(sec => sec.rows.map((r, i) => `${sec.rows.length > 1 ? `${i + 1}. ` : ""}${r.title}${r.description ? ` — ${r.description}` : ""}\n   \`${r.id}\``));
    return ctx.reply(`${o.body || title}\n\n${lines.join("\n")}`, { noButtons: true });
  };
  // Hapus pesan setelah durasi (ms) — satu fungsi dipakai semua fitur: ctx.deleteAfter(pesan|key, ms)
  ctx.deleteAfter = (target, ms = 5000) => {
    const key = target?.key ?? target;
    if (!key?.id) return null;
    const t = setTimeout(
      () => sock.sendMessage(key.remoteJid || ctx.chat, { delete: key }).catch(() => null),
      Math.max(500, Math.min(Number(ms) || 5000, 10 * 60 * 1000))
    );
    t.unref?.();
    return t;
  };
  // Respons satu pintu yang mengikuti pengaturan web "Gaya Respons" (normal | annotation | rich).
  // spec: { title, text, fields:[[k,v]], code:{lang,code}, image, links:[{text,url}], tip, footer, suggest }
  ctx.respondMode = (options = {}) => {
    const rs = customMod.getRespond();
    const k = String(ctx.command || ctx.cmd || "").toLowerCase();
    return options.mode in rs.modes ? options.mode : rs.plugins[k] || rs.default;
  };
  ctx.respond = async (spec = {}, options = {}) => {
    const mode = ctx.respondMode(options);
    if (mode === "rich") return ctx.card(spec.image && !spec.images ? { ...spec, images: [spec.image] } : spec, options);
    const lines = [
      spec.title && `*${spec.title}*`,
      spec.text,
      ...(spec.fields ?? []).map(([k, v]) => `◦ *${k}* : ${v}`),
      spec.code?.code && "```" + spec.code.code + "```",
      ...(spec.links ?? []).map(l => `🔗 ${l.text ? l.text + ": " : ""}${l.url}`),
      spec.tip && `_${spec.tip}_`,
      spec.footer && `_${spec.footer}_`
    ];
    const caption = lines.filter(Boolean).join("\n\n") || "-";
    const img = spec.image || spec.images?.[0];
    if (img) {
      const note = mode === "annotation" ? { annotations: [musicNote({ title: spec.title || "Info", author: spec.footer || app.config?.name })] } : {};
      return ctx.replyImage(img, caption, { ...options, ...note });
    }
    if (mode === "annotation")
      return ctx.reply(caption, {
        ...options,
        externalAdReply: {
          title: spec.title || app.config?.name || "Info",
          body: spec.footer || spec.tip || "",
          mediaType: 1,
          renderLargerThumbnail: false
        }
      });
    return ctx.reply(caption, options);
  };
  // Jawaban AI/teks panjang: markdown → blok rich (kode, tabel, judul), saran lanjutan & tombol tautan.
  ctx.answer = (text, options = {}) =>
    ctx.card(
      {
        text: String(text ?? ""),
        title: options.title,
        suggest: options.suggest,
        links: options.links,
        sources: options.sources,
        tip: options.tip,
        footer: options.footer
      },
      options
    );
  // Kirim aman ke jid mana pun (retry otomatis): ctx.send.to(jid, content, options)
  ctx.safeSend = (jid, content, options = {}) => sendSafe(sock, jid, content, options);
  // Kartu musik rich: sampul, info lagu (tabel), saran/tautan, lalu audio asli yang bisa diputar.
  // spec: { title, artist, album, duration, year, cover, audio (URL|Buffer), links, suggest, tip, noAudio }
  ctx.sendMusic = async (spec = {}, options = {}) => {
    const fields = [
      ["Judul", spec.title],
      ["Artis", spec.artist],
      ["Album", spec.album],
      ["Durasi", spec.duration],
      ["Rilis", spec.year]
    ].filter(([, v]) => v);
    const card = await ctx.send.card(
      {
        title: spec.title ? `🎵 ${spec.title}` : "🎵 Musik",
        images: spec.cover ? [spec.cover] : undefined,
        fields,
        tip: spec.tip || "Putar audio di bawah. Ketuk saran untuk lagu berikutnya.",
        suggest: spec.suggest,
        links: spec.links,
        footer: spec.footer
      },
      options
    );
    let audio = null;
    if (spec.audio && !spec.noAudio) {
      const src = Buffer.isBuffer(spec.audio) ? spec.audio : { url: String(spec.audio) };
      audio = await sendSafe(
        sock,
        options.jid || ctx.chat,
        {
          audio: src,
          mimetype: "audio/mpeg",
          fileName: `${[spec.artist, spec.title].filter(Boolean).join(" - ") || "musik"}.mp3`
        },
        { quoted: card?.key ? card : msg }
      );
    }
    return { card, audio };
  };
  ctx.sendContact = async (targetJidOrData, maybeData = null, maybeQuoted = null, options = {}) => {
    let jid = ctx.chat;
    let data = targetJidOrData;
    let quoted = maybeQuoted || (msg?.key ? msg : undefined);
    if (typeof targetJidOrData === "string" && targetJidOrData.includes("@")) {
      jid = targetJidOrData;
      data = maybeData;
    } else if (maybeData && typeof maybeData === "object" && !Array.isArray(maybeData)) {
      options = maybeData;
      quoted = options.quoted || (msg?.key ? msg : undefined);
    }
    if (!Array.isArray(data)) return null;
    if (!Array.isArray(data[0]) && typeof data[0] === "string") data = [data];
    const contacts = [];
    for (const [number, name] of data) {
      if (!number) continue;
      const cleanNumber = String(number).replaceAll(/[^0-9]/g, "");
      const njid = cleanNumber + "@s.whatsapp.net";
      const displayName = String(name || cleanNumber);
      let biz = {};
      try {
        if (typeof sock.getBusinessProfile === "function") {
          biz = (await sock.getBusinessProfile(njid)) || {};
        }
      } catch {}
      let photoBase64 = "";
      if (biz.description) {
        try {
          const ppUrl = await sock.profilePictureUrl(njid, "image");
          if (ppUrl) {
            const res = await axios.get(ppUrl, {
              responseType: "arraybuffer",
              timeout: 1e4
            });
            photoBase64 = Buffer.from(res.data).toString("base64");
          }
        } catch {}
      }
      const vcard = [
        "BEGIN:VCARD",
        "VERSION:3.0",
        `FN:${displayName.replaceAll("\n", "\\n")}`,
        "ORG:",
        `item1.TEL;waid=${cleanNumber}:+${cleanNumber}`,
        "item1.X-ABLabel:Ponsel",
        biz.email ? `item2.EMAIL;type=INTERNET:${(biz.email ?? "").replaceAll("\n", "\\n")}` : "",
        biz.email ? "item2.X-ABLabel:Email" : "",
        photoBase64 ? `PHOTO;BASE64:${photoBase64}` : "",
        biz.description
          ? `X-WA-BIZ-DESCRIPTION:${(biz.description ?? "").replaceAll("\n", "\\n")}`
          : "",
        `X-WA-BIZ-NAME:${displayName.replaceAll("\n", "\\n")}`,
        "END:VCARD"
      ]
        .filter(Boolean)
        .join("\n")
        .trim();
      contacts.push({
        vcard,
        displayName
      });
    }
    return await sendSafe(
      sock,
      jid,
      {
        ...options,
        contacts: {
          ...options,
          displayName:
            contacts.length >= 2 ? `${contacts.length} kontak` : (contacts[0]?.displayName ?? null),
          contacts
        }
      },
      {
        quoted,
        ...options
      }
    );
  };
  // ---- View Once (zapo): baca / kirim ----
  // Kutipan WhatsApp membuang mediaKey View Once, jadi sumber dicoba berurutan: vault (disimpan saat pesan masuk) →
  // store pesan → objek pesan itu sendiri → kutipan. Unduh & dekripsi memakai downloadMediaMessage zapo.
  ctx.viewOnceInfo = target => ViewOnce.inspect(viewOnceSources(target ?? ctx)[0]);
  const viewOnceSources = t => {
    const id = t?.id || t?.key?.id;
    // cache RAM → store persisten (tetap ada setelah restart; menyimpan mediaKey pesan asli)
    const cached = id
      ? app.caches?.messages?.get?.(id) || app.getMessage?.(id) || vault.getMessage(id)
      : null;
    return [
      cached?.message,
      cached?.rawMessage,
      cached?.msg?.message,
      t?.fakeObj?.message,
      t?.message,
      t?.rawMessage?.message,
      t?.rawMessage,
      t?.msg
    ].filter(Boolean);
  };
  ctx.readViewOnce = async (target = ctx.quoted || ctx) => {
    const id = target?.id || target?.key?.id;
    const saved = id ? vault.vaultRead(id) : null;
    return ViewOnce.read(viewOnceSources(target), { saved });
  };
  ctx.sendViewOnce = async (jid, content, options = {}) =>
    sock.sendMessage(jid, { ...content, viewOnce: true }, options);
  if (ctx.quoted && typeof ctx.quoted === "object") {
    ctx.quoted.readViewOnce = () => ctx.readViewOnce(ctx.quoted);
  }
  ctx.download = async (customMedia = null) => {
    try {
      if (customMedia) return await dlNode(customMedia);
      if (ctx.isAlbum && ctx.albumParentId && app.caches.album.has(ctx.albumParentId)) {
        const albumData = app.caches.album.get(ctx.albumParentId);
        if (albumData?.items?.length > 0) {
          const buffers = await Promise.all(albumData.items.map(item => dlNode(item)));
          return buffers.filter(Boolean);
        }
      }
      // Media di pesan ini sendiri (mis. gambar/video dengan caption .s) diutamakan; baru media dari pesan yang di-reply.
      if (ctx.hasOwnMedia) {
        const own = await dlNode(ctx.rawMessage || ctx.message || ctx.msg);
        if (own) return own;
      }
      if (ctx.quoted?.isMedia || ctx.quoted?.msg || ctx.quoted?.message) {
        const qBuf = await dlNode(ctx.quoted.message || ctx.quoted.msg || ctx.quoted.rawMessage);
        if (qBuf) return qBuf;
      }
      if (ctx.isMedia || ctx.msg || ctx.message) {
        const mBuf = await dlNode(ctx.rawMessage || ctx.message || ctx.msg);
        if (mBuf) return mBuf;
      }
      return null;
    } catch (err) {
      console.error(chalk.red("[ctx.download Error]"), err?.message || err);
      return null;
    }
  };
  ctx.getName = (jid = ctx.sender) => {
    const id = lidToJid(decodeJid(jid || ctx.sender || ""), sock);
    if (!id) return "Unknown";
    const c =
      sock.contacts?.[id] ||
      sock.store?.contacts?.[id] ||
      sock.chats?.[id] ||
      sock.store?.chats?.[id] ||
      {};
    return (
      (cleanId(id) === cleanId(ctx.sender) && (ctx.pushname || ctx.pushName)) ||
      (cleanId(id) === cleanId(botId) && (sock.user?.name || sock.user?.pushname)) ||
      c.name ||
      c.notify ||
      c.verifiedName ||
      c.subject ||
      extractNum(id) ||
      "Unknown"
    );
  };
  ctx.pushText = async (text, chatUpdate = {}) => {
    return await pushText(sock, msg, text, chatUpdate);
  };
  ctx.copyNForward = (
    jid = ctx.chat,
    targetMessage = msg,
    forwardingScore = true,
    options = {},
    customQuoted = undefined
  ) => {
    return copyNForward(sock, jid, targetMessage, forwardingScore, options, customQuoted);
  };
  const validVMPayload =
    ctx.rawMessage && typeof ctx.rawMessage === "object"
      ? ctx.rawMessage
      : {
          conversation: ctx.text || " "
        };
  ctx.vM = proto.WebMessageInfo.fromObject({
    key: ctx.key,
    message: validVMPayload,
    messageTimestamp: ctx.messageTimestamp
  });
  async function quotedFromStore(targetId) {
    if (!targetId) return null;
    const store = app.caches.messages ?? null;
    if (!store) return null;
    let cached = store.get(targetId);
    if (!cached) {
      for (const [k, v] of store.entries()) {
        if (k === targetId || v?.key?.id === targetId || v?.id === targetId) {
          cached = v;
          break;
        }
      }
    }
    if (cached) {
      if (cached.quoted !== undefined && cached.sender !== undefined) {
        return cached;
      }
      const rawTarget = cached.fakeObj || cached.vM || cached.msg || (cached.key ? cached : null);
      if (rawTarget) {
        return await smsg(sock, rawTarget);
      }
    }
    return null;
  }
  ctx.getQuotedObj = async () => {
    if (!ctx.quoted?.id) return null;
    const res = await quotedFromStore(ctx.quoted.id);
    return res || ctx.quoted;
  };
  if (ctx.quoted) {
    ctx.quoted.getQuotedObj = async () => {
      if (ctx.quoted.quoted) return ctx.quoted.quoted;
      const res = await quotedFromStore(ctx.quoted.id);
      return res?.quoted || res || ctx.quoted;
    };
  }
  // Namespace gaya zapo-js: ctx.send.<jenis>(...). Nama lama (ctx.send.cta dst.) tetap ada sebagai alias, dibaca saat dipanggil.
  const SEND = {
    cta: "sendCta",
    list: "sendLists",
    poll: "sendPoll",
    pollImage: "sendPollImage",
    carousel: "sendCarousel",
    contact: "sendContact",
    code: "sendCode",
    html: "sendRich",
    doc: "replyDocument",
    card: "card",
    answer: "answer",
    music: "sendMusic",
    to: "safeSend",
    ok: "ok",
    fail: "fail",
    warn: "warn",
    info: "info",
    usage: "usage",
    wait: "wait"
  };
  ctx.send = {};
  for (const [short, long] of Object.entries(SEND))
    Object.defineProperty(ctx.send, short, { enumerable: true, get: () => ctx[long] });
  ctx.rich = () => new AIRich(sock);
  // Rich "unified" bermedia (audio/gambar/video/dokumen) lewat relay + edit: ctx.unified().addText().addAudio(buf).send(jid)
  ctx.unified = () => new UnifiedRich(sock);
  ctx.sendUnified = (spec = {}, options = {}) =>
    sendUnified(sock, options.jid || ctx.chat, {
      quoted: msg?.key ? msg : undefined,
      ...spec
    });
  ctx.send.unified = ctx.sendUnified;
  return ctx;
}

export {
  replyOf,
  CustomCarousel,
  CtaButtonBuilder,
  CarouselCard,
  decodeJid,
  cleanId,
  extractNum,
  resolveLid,
  lidToPn,
  lidToJid,
  resizeImage,
  thumbs,
  relayUi,
  sendSafe,
  cleanQuoted,
  fixSession,
  unwrapMessage,
  payloadOfMsg,
  msgText,
  getBody,
  parseMention,
  getMentions,
  applyButtons,
  dlNode,
  detectDevice,
  foreignBot,
  extractIE,
  pushText,
  copyNForward,
  smsg,
  Button,
  ButtonV2,
  CustomCarousel as Carousel,
  AIRich,
  Poll,
  Toolkit,
  A2UI,
  sendA2UIWidget,
  MESSAGE_BUILDER_VERSION,
  AIRich as LeafRich,
  AIRich as LeafReach
};
