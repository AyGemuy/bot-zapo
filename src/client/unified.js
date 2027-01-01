// Rich "unified response" dengan MEDIA (audio / gambar / video / dokumen) — format respons bot WhatsApp:
// teks markdown + media terenkripsi yang dirujuk lewat `passthrough_payload.jarvis_envelope` dan
// `botMetadata.unifiedResponseMutation.mediaDetailsMetadataList`. Dikirim lewat relay + edit susulan
// (sama seperti AIRich), plus `edit()` untuk MENGUBAH pesan yang sudah terkirim (relay edit).
import crypto from "node:crypto";

import * as wa from "@/client/wa/index.js";
import { nativeForward, nativeOn } from "@/client/rich-native.js";
import { styleOutgoing } from "@/helper/utils/util.js";
import { editEnvelope, newMsgId, relayRich } from "@/client/wa/rich-relay.js";

import { autobind } from "@/helper/autobind.js";
const KINDS = ["audio", "image", "video", "document"];
const MIME = {
  audio: "audio/mpeg",
  image: "image/jpeg",
  video: "video/mp4",
  document: "application/octet-stream"
};
const sha = x => crypto.createHash("sha256").update(x).digest("hex");
const b64 = u8 => Buffer.from(u8).toString("base64");
const rid = n => crypto.randomBytes(n).toString("base64url").slice(0, n);
const uuid = () => crypto.randomUUID();
const num = v => (typeof v === "number" ? v : Number(v?.toString?.() ?? v ?? 0));

const md = text => ({
  view_model: {
    __typename: "GenAISingleLayoutViewModel",
    primitive: { __typename: "GenAIMarkdownTextUXPrimitive", text }
  }
});

/** unified: kumpulan fungsi modul ini dibungkus kelas (instance tunggal; fungsi bernama diekspor sebagai alias). */
class UnifiedService {
  constructor() {
    autobind(this, ["kindOf", "sendUnified"]);
  }

  /** Tebak jenis media dari mime / ekstensi. */
  kindOf(src, mime = "", name = "") {
    const t = `${mime} ${name} ${typeof src === "string" ? src.split("?")[0] : ""}`.toLowerCase();
    if (/audio|\.(mp3|m4a|ogg|opus|wav|aac|flac)\b/.test(t)) return "audio";
    if (/video|\.(mp4|mkv|webm|mov|3gp)\b/.test(t)) return "video";
    if (/image|\.(jpe?g|png|webp|gif)\b/.test(t)) return "image";
    return "document";
  }

  /** Jalan pintas: kirim teks + media sekaligus. items: [src | { src, type, name, caption, mimetype }] */
  async sendUnified(sock, jid, { title, text, items = [], footer, ...options } = {}) {
    const u = new UnifiedRich(sock);
    if (title) u.setTitle(title);
    if (text) u.addText(text);
    for (const it of items) {
      if (it && typeof it === "object" && !Buffer.isBuffer(it) && it.src != null)
        u.addMedia(it.src, it);
      else u.addMedia(it);
    }
    if (footer) u.setFooter(footer);
    return u.send(jid, options);
  }
}
const unifiedService = new UnifiedService();
const kindOf = unifiedService.kindOf;
const sendUnified = unifiedService.sendUnified;

class UnifiedRich {
  constructor(sock) {
    if (!sock) throw new Error("Socket is required");
    this._sock = sock;
    this._title = "";
    this._sections = [];
    this._items = []; // media menunggu unggah
    this._intro = [];
    this._contextInfo = {};
    this._footer = "";
  }
  setTitle(t) {
    this._title = String(t ?? "");
    return this;
  }
  setFooter(t) {
    this._footer = String(t ?? "");
    return this;
  }
  setContextInfo(c) {
    this._contextInfo = { ...this._contextInfo, ...(c ?? {}) };
    return this;
  }
  /** Teks markdown (satu bagian layout per pemanggilan). */
  addText(text) {
    const t = String(text ?? "").trim();
    if (t) {
      this._sections.push(md(t));
      this._intro.push(t);
    }
    return this;
  }
  /** Media apa pun: Buffer | path | URL | data: URI. opts: { type, mimetype, name, caption } */
  addMedia(src, opts = {}) {
    if (src == null) throw new TypeError("sumber media kosong");
    const kind = KINDS.includes(opts.type)
      ? opts.type
      : kindOf(src, opts.mimetype, opts.name || opts.fileName);
    this._items.push({ src, kind, ...opts });
    return this;
  }
  addAudio(src, opts = {}) {
    return this.addMedia(src, { ...opts, type: "audio" });
  }
  addImage(src, opts = {}) {
    return this.addMedia(src, { ...opts, type: "image" });
  }
  addVideo(src, opts = {}) {
    return this.addMedia(src, { ...opts, type: "video" });
  }
  addDocument(src, opts = {}) {
    return this.addMedia(src, { ...opts, type: "document" });
  }

  /** Unggah semua media → { files, details, lines }. */
  async _upload() {
    const files = {};
    const details = [];
    const lines = [];
    const stamp = Date.now();
    let i = 0;
    for (const it of this._items) {
      i++;
      const m = await wa.prepMedia(
        { [it.kind]: it.src, ...(it.mimetype ? { mimetype: it.mimetype } : {}) },
        { client: this._sock.client }
      );
      const node = m[`${it.kind}Message`];
      const mt = node.mimetype || it.mimetype || MIME[it.kind];
      const ext = (mt.split("/")[1] || "bin")
        .replace(/[^a-z0-9]/gi, "")
        .replace("mpeg", "mp3")
        .replace("jpeg", "jpg");
      const fname = it.name || it.fileName || `${it.kind}-${stamp}-${i}.${ext}`;
      const path = `sandbox://workspace/media/${stamp}-${i}/${fname}`;
      const url = `jarvis-media://${sha(path)}`;
      const fileSha = b64(node.fileSha256);
      const enc = b64(node.fileEncSha256);
      const key = b64(node.mediaKey);
      const ts = num(node.mediaKeyTimestamp) || Math.floor(Date.now() / 1000);
      const length = num(node.fileLength);
      files[path] = {
        content_hash: fileSha,
        encrypted_media: {
          direct_path: node.directPath,
          file_enc_sha256_b64: enc,
          file_length: length,
          file_sha256_b64: fileSha,
          media_key_b64: key,
          media_key_timestamp_ms: ts,
          media_transport: "mmg",
          media_type: it.kind === "document" ? "document" : it.kind,
          mime_type: mt
        },
        filename: fname,
        mime_type: mt,
        size_bytes: length,
        url
      };
      const mediaRef = {
        fileSha256: node.fileSha256,
        mediaKey: node.mediaKey,
        fileEncSha256: node.fileEncSha256,
        directPath: node.directPath,
        mediaKeyTimestamp: ts,
        mimetype: mt
      };
      details.push({ id: sha(url), highResMedia: mediaRef, previewMedia: { ...mediaRef } });
      lines.push(`![${it.caption || it.title || fname}](${path})`);
    }
    return { files, details, lines };
  }

  async build(jid, options = {}) {
    const { files, details, lines } = await this._upload();
    const text = [...this._intro, ...lines].join("\n\n");
    const sections = [...this._sections];
    for (const l of lines) sections.push(md(l.replace(/^!\[(.*?)\].*$/, "$1")));
    if (this._footer) sections.push(md(`_${this._footer}_`));
    const now = Date.now();
    const msgId = `assistant-msg-${uuid()}`;
    const envelope = {
      envelope_version: 1,
      file_metadata: files,
      stream_event_row: {
        display_text: text,
        display_text_ready: true,
        display_text_updated_at_ms: now,
        event_name: "message.assistant",
        is_thread: true,
        message_id: msgId,
        occurred_at_ms: now,
        parent_agent_id: uuid(),
        payload: {},
        reply_to_message_id: uuid(),
        resources: [],
        role: "assistant",
        seq: 1,
        session_id: uuid(),
        transcript_surface: "main_chat",
        visibility: "public"
      }
    };
    const data = {
      response_id: rid(16),
      sections,
      passthrough_payload: {
        __typename: "iEnzCommandTestAuthJobFetch",
        envelope_schema_version: "1",
        jarvis_envelope: JSON.stringify(envelope)
      }
    };
    const forward =
      options.forwarded === false
        ? {}
        : {
            forwardingScore: 2,
            isForwarded: true,
            forwardOrigin: 5,
            botMessageSharingInfo: { forwardScore: 2 }
          };
    const q = options.quoted;
    const quoted = q?.key
      ? {
          stanzaId: q.key.id,
          participant: q.key.participant || q.participant || q.key.remoteJid,
          quotedType: 0,
          quotedMessage: q.message ?? undefined
        }
      : {};
    return wa.signContent(
      {
        messageContextInfo: {
          threadId: [],
          botMetadata: {
            ...(this._title ? { messageDisclaimerText: this._title } : {}),
            unifiedResponseMutation: { mediaDetailsMetadataList: details },
            botRenderingConfigMetadata: {
              bloksVersioningId: "bfab92aa51d8d5ac9d99d0b0c952548d133f8a75aec2cf0d79e7b814be1aa7ba",
              pixelDensity: 2.55
            }
          }
        },
        botForwardedMessage: {
          message: {
            richResponseMessage: {
              submessages: [],
              messageType: 1,
              unifiedResponse: { data: Buffer.from(JSON.stringify(data)) },
              contextInfo: {
                mentionedJid: [],
                groupMentions: [],
                statusAttributions: [],
                experienceIds: [],
                sourceExperienceIds: [],
                ...forward,
                ...quoted,
                ...this._contextInfo
              }
            }
          }
        }
      },
      wa.richSignOn(options)
    );
  }

  /** Bubble rich NATIVE (teks saja, persis format relayMessage acuan); media dikirim sebagai pesan biasa. */
  _nativeContent(options = {}) {
    const q = options.quoted;
    const quoted = q?.key
      ? {
          stanzaId: q.key.id,
          participant: q.key.participant || q.participant || q.key.remoteJid,
          quotedType: 0,
          quotedMessage: q.message ?? undefined
        }
      : {};
    const out = [];
    const sty = t => (options.noStyle === true ? t : styleOutgoing(t));
    if (this._title) out.push({ messageType: 2, messageText: `**${sty(this._title)}**` });
    for (const t of this._intro) out.push({ messageType: 2, messageText: sty(t) });
    if (!this._intro.length && !this._title && this._items.length)
      out.push({ messageType: 2, messageText: "📎 Media" });
    if (this._footer) out.push({ messageType: 2, messageText: `_${sty(this._footer)}_` });
    if (!out.length) out.push({ messageType: 2, messageText: " " });
    return {
      botForwardedMessage: {
        message: {
          richResponseMessage: {
            messageType: 1,
            submessages: out,
            contextInfo: {
              ...(options.forwarded === false ? {} : nativeForward()),
              ...quoted,
              ...this._contextInfo
            }
          }
        }
      }
    };
  }

  /** Kirim media (audio/gambar/video/dokumen) sebagai pesan biasa setelah bubble rich. */
  async _sendMedia(jid, options = {}) {
    for (const it of this._items) {
      const content = {
        [it.kind]: it.src,
        ...(it.mimetype ? { mimetype: it.mimetype } : {}),
        ...(it.kind === "document" ? { fileName: it.name || it.fileName || "file" } : {}),
        ...(it.caption && it.kind !== "audio" ? { caption: it.caption } : {})
      };
      try {
        await this._sock.sendMessage(jid, content, { quoted: options.quoted });
      } catch (e) {
        console.warn("[unified] media gagal terkirim:", e?.message || e);
      }
    }
  }

  /** Kirim: native (bubble teks + media biasa) — atau format lama (unifiedResponse + edit susulan) bila RT.rich.native=false. */
  async send(jid, options = {}) {
    if (nativeOn(options)) {
      const fullMsg = wa.buildMsg(jid, this._nativeContent(options), {
        userJid: this._sock.user?.id,
        ...options
      });
      await relayRich(this._sock, jid, fullMsg, options);
      await this._sendMedia(jid, options);
      return fullMsg;
    }
    const content = await this.build(jid, options);
    const fullMsg = wa.buildMsg(jid, content, { userJid: this._sock.user?.id, ...options });
    await relayRich(this._sock, jid, fullMsg, options);
    return fullMsg;
  }

  /** Ubah pesan rich yang SUDAH terkirim (relay edit): `key` = key pesan target (milik bot). */
  async edit(jid, key, options = {}) {
    const id = key?.id ?? key;
    if (!id) throw new Error("key/id pesan yang diedit wajib");
    const native = nativeOn(options);
    const content = native ? this._nativeContent(options) : await this.build(jid, options);
    const editMsg = wa.buildMsg(jid, editEnvelope(jid, id, content), {
      userJid: this._sock.user?.id,
      messageId: newMsgId(this._sock, jid)
    });
    const relayOpts = {
      messageId: editMsg.key.id,
      additionalNodes: native
        ? options.additionalNodes
        : wa.signNodes(options.additionalNodes, wa.richSignOn(options))
    };
    await this._sock.relayMessage(jid, editMsg.message, relayOpts);
    return editMsg;
  }
  async run(jid, sock, options = {}) {
    return this.send(jid, options);
  }
}


export { UnifiedRich, sendUnified, kindOf };

export { unifiedService };
