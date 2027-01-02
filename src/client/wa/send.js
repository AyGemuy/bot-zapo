import { noForward } from "@/client/wa/no-forward.js";
import { withStanzaNodes } from "@/client/wa/stanza.js";
import { dedupeWm } from "@/ui/brand.js";
import { noteSent } from "@/core/scope.js";
import { registerStyler, tidyText } from "@/helper/utils/util.js";
import { autoMention } from "@/ui/responsive.js";
import { currentStyle } from "@/ui/style.js";
import { stripBrand } from "@/ui/brand.js";
import { mapReaction } from "@/ui/status.js";
import * as messages from "@/client/wa/messages.js";
import * as utils from "@/helper/utils/wa.js";
import { proto } from "@/helper/utils/wa.js";

import { RT } from "@/core/runtime.js";
const MEDIA = ["image", "video", "audio", "document", "sticker"];

/* ---------- quote ---------- */
// Menyiapkan quote untuk zapo. Tahan terhadap quote palsu (tanpa key.id) dan participant LID yang
// dibuang oleh cleanQuoted (di grup, quote tanpa participant tidak tampil di WhatsApp).
// Hook opsional (dipasang index.js): menukar `quoted` sesuai mode normal/fake/random dari dashboard.
let quoteResolver = null;

let textStyler = null;

function isRawProto(c) {
  const keys = Object.keys(c).filter(k => c[k] !== undefined);
  if (!keys.length) return false;
  function protoKey(k) {
    return (
      k === "conversation" ||
      k === "bloksWidget" ||
      k === "messageContextInfo" ||
      /Message(V\d+)?$/.test(k)
    );
  }
  return (
    keys.some(protoKey) &&
    !keys.some(k =>
      [
        "text",
        "image",
        "video",
        "audio",
        "document",
        "sticker",
        "react",
        "delete",
        "poll",
        "contacts",
        "location",
        "pin",
        "unpin",
        "keep",
        "unkeep",
        "event",
        "eventResponse",
        "pollVote",
        "stickerPack"
      ].includes(k)
    )
  );
}

function toList(...arrs) {
  return [
    ...new Set(
      arrs
        .flat()
        .filter(Boolean)
        .map(j => utils.jidNorm(String(j)) || String(j))
    )
  ];
}

function splitContext(content, options) {
  const ci = stripBrand({
    ...(content.contextInfo ?? {}),
    ...(options.contextInfo ?? {})
  });
  const mentions = toList(
    content.mentions ?? [],
    options.mentions ?? [],
    ci.mentionedJid ?? [],
    options.mentionedJid ?? []
  );
  for (const k of ["stanzaId", "participant", "quotedMessage", "remoteJid", "mentionedJid"])
    delete ci[k];
  const raw = Object.keys(ci).length ? ci : undefined;
  return { raw, mentions };
}

/* ---------- saluran pengiriman bersama ---------- */
async function dispatch(sock, jid, zcontent, zopts = {}, extra = {}) {
  zcontent = noForward(zcontent);
  zopts = noForward(zopts);
  autoMention(zcontent, zopts, currentStyle().sender); // "@nomor" pengirim di teks → benar-benar jadi mention
  return withStanzaNodes(
    extra.additionalNodes,
    () => dispatchRaw(sock, jid, zcontent, zopts, extra),
    extra.stanzaDrop
  );
}

async function dispatchRaw(sock, jid, zcontent, zopts = {}, extra = {}) {
  const client = sock.client;
  if (utils.isStatusJid(jid)) {
    return client.status.send({
      content: zcontent,
      recipients: toList(extra.statusJidList ?? []),
      options: zopts
    });
  }
  if (utils.isNewsletter(jid)) {
    const r = await client.newsletter.send(jid, zcontent);
    return { id: r?.id ?? zopts.id, ...r };
  }
  return client.message.send(jid, zcontent, zopts);
}

/* ---------- membangun Proto.IMessage mentah (untuk status grup / album) ---------- */
async function buildRaw(sock, content, options = {}) {
  const { raw, mentions } = splitContext(content, options);
  const ci =
    raw || mentions.length
      ? { ...(raw ?? {}), ...(mentions.length ? { mentionedJid: mentions } : {}) }
      : undefined;
  const kind = MEDIA.find(k => content[k] != null);
  if (kind) {
    const m = await messages.prepMedia(content, { client: sock.client });
    if (ci) m[`${kind}Message`].contextInfo = ci;
    return m;
  }
  if (content.text != null)
    return {
      extendedTextMessage: { text: String(content.text), ...(ci ? { contextInfo: ci } : {}) }
    };
  if (content.contacts) return buildContacts(content.contacts, ci);
  if (content.location)
    return { locationMessage: { ...content.location, ...(ci ? { contextInfo: ci } : {}) } };
  if (isRawProto(content)) return content;
  throw new Error("Konten tidak didukung untuk dibangun menjadi proto");
}

function buildContacts(c, ci) {
  const list = c.contacts ?? [];
  if (list.length === 1)
    return {
      contactMessage: {
        displayName: list[0].displayName,
        vcard: list[0].vcard,
        ...(ci ? { contextInfo: ci } : {})
      }
    };
  return {
    contactsArrayMessage: {
      displayName: c.displayName || `${list.length} kontak`,
      contacts: list.map(x => ({ displayName: x.displayName, vcard: x.vcard })),
      ...(ci ? { contextInfo: ci } : {})
    }
  };
}

function setQuoter(fn) {
  quoteResolver = typeof fn === "function" ? fn : null;
}

function setTextStyler(fn) {
  textStyler = typeof fn === "function" ? fn : null;
  registerStyler(fn); // pesan tombol (msg-builder) memakai penata yang sama
}

function buildQuote(q, jid) {
  if (quoteResolver) q = quoteResolver(q, jid);
  if (!q || typeof q !== "object") return undefined;
  const key = { ...(q.key ?? {}) };
  if (!q.key && !q.message) return undefined;
  key.id ||=
    "3EB0" +
    Math.random().toString(16).slice(2, 14).toUpperCase() +
    Date.now().toString(16).toUpperCase().slice(-6);
  key.remoteJid ||= jid;
  if (jid.endsWith("@g.us") || jid.endsWith("@broadcast")) {
    key.participant =
      key.participant ||
      key.participantAlt ||
      key.participantJid ||
      key.participantLid ||
      q.participant;
  }
  let message = q.message;
  if (!message || typeof message !== "object" || !Object.keys(message).length)
    message = { conversation: q.text || q.body || " " };
  return { key, message };
}

/* ---------- translator utama ---------- */
async function translate(sock, jid, content, options) {
  const id = options.messageId || utils.newId(sock.user?.id);
  if (!options.noStyle && !content.noStyle) {
    if (typeof content.text === "string") content = { ...content, text: tidyText(content.text) };
    if (typeof content.caption === "string") content = { ...content, caption: tidyText(content.caption) };
  }
  if (textStyler && !options.noStyle && !content.noStyle) {
    // tema + font dari dashboard untuk semua teks/caption plugin (kecuali pesan yang menandai noStyle)
    // footer "© bot" hanya untuk balasan teks/caption biasa (pesan tombol sudah punya footer sendiri)
    const plain = !content.footer && !content.buttons && !content.interactiveButtons;
    const st = t => textStyler(t, { footer: plain, gaya: options.gaya });
    if (typeof content.text === "string") content = { ...content, text: st(content.text) };
    if (typeof content.caption === "string") content = { ...content, caption: st(content.caption) };
  }
  if (!options.noStyle && !content.noStyle) {
    if (typeof content.text === "string") content = { ...content, text: dedupeWm(content.text, content.footer) };
    if (typeof content.caption === "string") content = { ...content, caption: dedupeWm(content.caption, content.footer) };
  }
  const quote = buildQuote(options.quoted, jid);
  const { raw, mentions } = splitContext(content, options);
  const zopts = { id };
  if (quote) zopts.quote = quote;
  if (mentions.length) zopts.mentions = mentions;
  const exp = options.ephemeralExpiration ?? options.expiration;
  if (exp !== undefined) zopts.expirationSeconds = exp;
  // opsi resmi zapo (zapo.to › Sending messages) yang diteruskan apa adanya bila diisi
  for (const k of ["ackTimeoutMs", "maxAttempts", "retryDelayMs"]) {
    if (Number.isFinite(options[k])) zopts[k] = options[k];
  }
  for (const k of ["disableGroupEphemeralAutoInject", "disableDirectEphemeralAutoInject"]) {
    if (options[k] === true) zopts[k] = true;
  }
  if (options.forward !== undefined) zopts.forward = options.forward;
  const cleanups = [];
  const res = { id, zopts, cleanups, statusJidList: options.statusJidList };
  const ctxField = raw ? { contextInfo: { raw } } : {};

  if (content.delete) {
    res.zcontent = { type: "revoke", target: content.delete };
    delete zopts.quote;
    return res;
  }
  if (content.react) {
    res.zcontent = { type: "reaction", emoji: content.react.text ?? "", target: content.react.key };
    delete zopts.quote;
    delete zopts.mentions;
    return res;
  }
  // ── tipe pesan native zapo-js yang sebelumnya belum terjangkau lewat sendMessage ──
  function tgt(v) {
    return v?.key ? v.key : v;
  }
  for (const [field, type] of [
    ["pin", "pin"],
    ["unpin", "unpin"],
    ["keep", "keep"],
    ["unkeep", "unkeep"]
  ]) {
    if (content[field]) {
      const v = content[field];
      res.zcontent = { type, target: tgt(v) };
      if (type === "pin")
        res.zcontent.durationSecs = content.durationSecs ?? v?.durationSecs ?? v?.duration ?? 86400; // wajib agar pin terlihat
      delete zopts.quote;
      delete zopts.mentions;
      return res;
    }
  }
  if (content.event) {
    const e = content.event,
      sec = x =>
        x == null
          ? undefined
          : x instanceof Date
            ? Math.floor(x.getTime() / 1e3)
            : x > 1e11
              ? Math.floor(x / 1e3)
              : Math.floor(x);
    res.zcontent = {
      type: "event",
      ...e,
      startTime: sec(e.startTime ?? e.start),
      ...((e.endTime ?? e.end) ? { endTime: sec(e.endTime ?? e.end) } : {}),
      ...ctxField
    };
    delete res.zcontent.start;
    delete res.zcontent.end;
    return res;
  }
  if (content.eventResponse) {
    res.zcontent = { type: "event-response", ...content.eventResponse };
    delete zopts.quote;
    return res;
  }
  if (content.pollVote) {
    res.zcontent = { type: "poll-vote", ...content.pollVote };
    delete zopts.quote;
    return res;
  }
  if (content.stickerPack) {
    res.zcontent = { type: "sticker-pack", ...content.stickerPack, ...ctxField };
    return res;
  }
  if (content.forward) {
    res.zcontent = messages.fwdContent(content.forward, content.force);
    delete zopts.quote;
    return res;
  }
  if (content.poll) {
    const values = (content.poll.values || content.poll.options || []).map(v =>
      typeof v === "string" ? v : String(v?.optionName || v?.name || v)
    );
    res.zcontent = {
      type: "poll",
      name: content.poll.name,
      options: values,
      selectableCount: content.poll.selectableCount ?? content.poll.selectableOptionsCount ?? 1,
      ...(content.poll.allowAddOption ? { allowAddOption: true } : {}),
      ...(content.poll.hideParticipantName || content.poll.hideVoter ? { hideParticipantName: true } : {}),
      ...ctxField
    };
    return res;
  }
  if (content.contacts) {
    res.zcontent = buildContacts(
      content.contacts,
      raw ? { ...raw, ...(mentions.length ? { mentionedJid: mentions } : {}) } : undefined
    );
    delete zopts.mentions;
    return res;
  }
  if (content.location) {
    res.zcontent = {
      locationMessage: { ...content.location, ...(raw ? { contextInfo: raw } : {}) }
    };
    return res;
  }
  if (content.groupStatus) {
    const inner = await buildRaw(sock, content.groupStatus, options);
    res.zcontent = { groupStatusMessageV2: { message: inner } };
    delete zopts.quote;
    delete zopts.mentions;
    return res;
  }
  const kind = MEDIA.find(k => content[k] != null);
  if (kind) {
    const r = await messages.mediaSrc(content[kind]);
    cleanups.push(r.cleanup);
    const mimetype =
      content.mimetype ||
      r.mimetype ||
      (kind === "audio" && content.ptt ? "audio/ogg; codecs=opus" : messages.DEFAULT_MIME[kind]);
    const z = {
      type: content.ptv && kind === "video" ? "ptv" : kind,
      media: r.media,
      mimetype,
      ...ctxField
    };
    for (const k of [
      "caption",
      "fileName",
      "ptt",
      "gifPlayback",
      "seconds",
      "width",
      "height",
      "jpegThumbnail",
      "fileLength",
      "isAnimated",
      "waveform",
      "annotations"
    ]) {
      if (content[k] !== undefined) z[k] = content[k];
    }
    if (kind === "audio") {
      // ptt → ogg/opus + waveform + durasi; bukan ptt → audio biasa apa adanya (tanpa waveform), mimetype sesuai isi
      const ptt = content.ptt === true;
      const ex = await messages.prepVoice(r, {
        ptt,
        mime: z.mimetype,
        waveform: content.waveform,
        seconds: content.seconds
      });
      z.media = r.media;
      z.ptt = ptt;
      if (ex.mime) z.mimetype = ex.mime;
      if (ptt && ex.waveform && content.waveform === undefined) z.waveform = ex.waveform;
      if (ex.seconds && content.seconds === undefined) z.seconds = ex.seconds;
      if (!ptt && /codecs=opus/i.test(z.mimetype) && !content.mimetype)
        z.mimetype = "audio/ogg; codecs=opus";
    }
    if (kind === "video" && !z.jpegThumbnail) {
      const vt = await messages.videoThumb(r.media);
      if (vt) z.jpegThumbnail = vt;
    }
    if (kind === "document" && !z.fileName) z.fileName = "file";
    if (content.messageContextInfo) z.messageContextInfo = content.messageContextInfo;
    res.zcontent = z;
    if (content.viewOnce || options.viewOnce) zopts.viewOnce = true;
    return res;
  }
  // gambar gagal dibuat (image/video kosong) tetapi caption ada → tetap terkirim sebagai teks
  if (content.text === undefined && content.caption && MEDIA.every(k => content[k] == null) && !isRawProto(content))
    content = { ...content, text: content.caption };
  if (content.text !== undefined) {
    const z = {
      type: "text",
      text: String(content.text),
      linkPreview: content.linkPreview ?? false,
      ...ctxField
    };
    res.zcontent = z;
    if (content.edit?.id) {
      zopts.editKey = { id: content.edit.id, participant: content.edit.participant };
      delete zopts.quote;
    }
    return res;
  }
  if (isRawProto(content)) {
    res.zcontent = content;
    delete zopts.quote;
    delete zopts.mentions;
    return res;
  }
  throw new Error(`sendMessage: bentuk konten tidak didukung (${Object.keys(content).join(", ")})`);
}

/* ---------- WebMessageInfo hasil kirim ---------- */
function toWebMsg(sock, jid, id, message, result) {
  return {
    key: { remoteJid: jid, fromMe: true, id, participant: undefined },
    message: message ?? {},
    messageTimestamp: Math.floor(Date.now() / 1000),
    status: 1,
    ack: result?.ack,
    toJSON() {
      const { ack, toJSON, ...r } = this;
      return r;
    }
  };
}

async function sendMessage(sock, jid, content, options = {}) {
  if (typeof content === "string") content = { text: content };
  if (!content || typeof content !== "object") throw new Error("sendMessage: konten kosong");
  if (content.react) {
    // emoji status kanonik (⏳ ✅ ❌ ⚠️) mengikuti pengaturan dashboard; dimatikan → tidak dikirim
    const emoji = mapReaction(content.react.text ?? "");
    if (emoji === null) return null;
    content = { ...content, react: { ...content.react, text: emoji } };
  }
  const to = normTarget(jid);
  const t = await translate(sock, to, content, options);
  try {
    const result = await dispatch(sock, to, t.zcontent, t.zopts, {
      ...t,
      additionalNodes: options.additionalNodes ?? t.additionalNodes
    });
    const id = result?.id || t.id;
    const message = sock._takeOutgoing(id) || (t.zcontent?.type ? {} : t.zcontent);
    const sent = toWebMsg(sock, to, id, message, result);
    if (!content.react && !content.delete) noteSent(sent);
    return sent;
  } finally {
    t.cleanups.forEach(f => f());
  }
}

// edit BERSARANG di botForwardedMessage (rich): relay acuan tidak memberi stanza edit="1"/decrypt-fail="hide";
// zapo membuka bungkus botForwardedMessage lalu menandainya → klien tetap minta "unduh/verifikasi". Atribut itu dibuang.
// Kembalikan perilaku lama dengan env RICH_EDIT_ATTR=1.
function nestedEditDrop(body) {
  if (RT.rich.editAttr) return undefined;
  const pm = body?.botForwardedMessage?.message?.protocolMessage;
  const t = pm?.type;
  return pm && (t === 14 || t === "MESSAGE_EDIT") ? ["edit", "decrypt-fail"] : undefined;
}

async function relayMessage(sock, jid, message, opts = {}) {
  const to = normTarget(jid);
  const id = opts.messageId || utils.newId(sock.user?.id);
  const body = message?.message && message?.key ? message.message : message;
  const result = await dispatch(
    sock,
    to,
    body,
    // editKey: zapo sendiri yang membungkus isi sebagai MESSAGE_EDIT + atribut stanza-nya
    { id, ...(opts.editKey ? { editKey: opts.editKey } : {}) },
    {
      statusJidList: opts.statusJidList,
      additionalNodes: opts.additionalNodes,
      stanzaDrop: opts.stanzaDrop ?? nestedEditDrop(body)
    }
  );
  noteSent({ key: { remoteJid: to, fromMe: true, id: result?.id || id }, message: body });
  return result?.id || id;
}

function normTarget(jid) {
  if (!jid) throw new Error("jid tujuan kosong");
  const s = String(jid);
  if (!s.includes("@")) return `${s.replaceAll(/\D/g, "")}@s.whatsapp.net`;
  const d = utils.jidDecode(s);
  if (d && s.includes(":") && !s.endsWith("@g.us")) return `${d.user}@${d.server}`;
  return s;
}

/* ---------- album ---------- */
async function sendAlbum(sock, jid, items, options = {}) {
  const to = normTarget(jid);
  const list = (items ?? []).filter(Boolean);
  const imgs = list.filter(i => i.image).length,
    vids = list.filter(i => i.video).length;
  const parent = await sendMessage(
    sock,
    to,
    { albumMessage: { expectedImageCount: imgs, expectedVideoCount: vids } },
    options
  );
  const out = [parent];
  for (const it of list) {
    const assoc = {
      messageAssociation: {
        associationType: proto.MessageAssociation?.AssociationType?.MEDIA_ALBUM ?? 1,
        parentMessageKey: { id: parent.key.id, remoteJid: to, fromMe: true }
      }
    };
    const msg = await sendMessage(
      sock,
      to,
      { ...it, messageContextInfo: assoc },
      { ...options, quoted: undefined }
    ).catch(e => {
      sock.logger?.warn?.("album child gagal: " + e.message);
      return null;
    });
    if (msg) out.push(msg);
    await utils.delay(options.albumDelay ?? 300);
  }
  return out;
}

export {
  toList,
  dispatch,
  buildRaw,
  setQuoter,
  setTextStyler,
  buildQuote,
  translate,
  toWebMsg,
  sendMessage,
  relayMessage,
  normTarget,
  sendAlbum
};
