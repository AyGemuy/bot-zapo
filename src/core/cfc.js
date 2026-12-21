// CFC (Custom Fake Chat): bundel riwayat grup kustom (pesan "seolah" dikirim anggota lain, pada waktu tertentu).
// Dulu ditandai "tidak dimigrasikan" karena diduga butuh internal Signal zapo-js tidak ekspos. Ternyata zapo-js 1.12
// punya jalur resmi untuk ini: `client.message.shareGroupHistory(groupJid, { toJids, messages })` — mengenkripsi
// & mengirim bundel `Proto.IWebMessageInfo[]` per-device, hanya ke `toJids` (anggota grup yang dipilih), diikuti
// notice tersembunyi ke seluruh grup. Builder di bawah menyusun entri bundel itu secara manual (participant &
// timestamp bebas ditentukan pemanggil), lalu mengirimnya lewat API resmi tsb — bukan dekripsi/transport manual.
//
// Batasan nyata dari API ini (bukan buatan kita, dari dokumentasi zapo-js):
//  - `toJids` wajib anggota grup **saat ini**, ditulis sesuai mode addressing grup (`@lid` utk grup ber-LID,
//    `@s.whatsapp.net` utk grup biasa) — baca dari `sock.groupMetadata(jid)`.
//  - Akun pengirim harus mendapat AB-prop `group_history_send` (dari server WhatsApp); kalau tidak, server menolak
//    dengan SMAX_INVALID. Grup `admin_share`-only menolak pengirim non-admin.
//  - Entri bundel yang dikirim murni metadata sisi klien (participant/timestamp/isi bebas kita isi) — WhatsApp tidak
//    memverifikasi bahwa participant itu "benar-benar" mengirim pesan tsb, sama seperti perilaku CFC versi lama.

import crypto from "node:crypto";
import { proto } from "@/client/wa/index.js";

import { autobind } from "@/helper/autobind.js";
const NOT_GROUP = "CFC hanya bisa dipakai di dalam grup (groupJid harus diakhiri @g.us).";

class CFC {
  constructor(sock) {
    if (!sock) throw new Error("sock wajib diisi");
    this.sock = sock;
  }
  /** `groupJid` opsional di sini — bisa juga diisi saat `.send(groupJid, toJids)`. */
  builder(groupJid) {
    return new CFCBuilder(this.sock, groupJid);
  }
}

/** cfc: kumpulan fungsi modul ini dibungkus kelas (instance tunggal; fungsi bernama diekspor sebagai alias). */
class CfcService {
  constructor() {
    autobind(this, ["genId", "attachQuoted"]);
  }

  genId() {
    return "3EB0" + crypto.randomBytes(8).toString("hex").toUpperCase();
  }

  attachQuoted(message, quoted) {
    if (!quoted) return message;
    const ctx = {
      stanzaId: quoted.key.id,
      participant: quoted.key.participant,
      quotedMessage: quoted.message
    };
    const holder = message.extendedTextMessage || message.imageMessage || message.videoMessage;
    if (holder) {
      holder.contextInfo = { ...(holder.contextInfo ?? {}), ...ctx };
    } else if (typeof message.conversation === "string") {
      message.extendedTextMessage = { text: message.conversation, contextInfo: ctx };
      delete message.conversation;
    }
    return message;
  }
}
const cfcService = new CfcService();
const genId = cfcService.genId;
const attachQuoted = cfcService.attachQuoted;


class CFCBuilder {
  constructor(sock, groupJid) {
    this.sock = sock;
    this.groupJid = groupJid;
    this.messages = [];
  }

  _push(message, { participant, timestamp, quoted, id } = {}) {
    if (!participant)
      throw new Error(
        "opts.participant wajib diisi (JID anggota yang akan tampil sebagai pengirim entri ini)."
      );
    attachQuoted(message, quoted);
    const key = { remoteJid: this.groupJid, fromMe: false, id: id || genId(), participant };
    const wmi = proto.WebMessageInfo.fromObject({
      key,
      message,
      participant: participant || undefined,
      messageTimestamp: timestamp ?? Math.floor(Date.now() / 1e3),
      status: proto.WebMessageInfo.Status?.DELIVERY_ACK ?? 4
    });
    this.messages.push(wmi);
    return wmi;
  }

  /** Pesan teks buatan. `opts.mentions` untuk tag, `opts.quoted` untuk membalas entri lain dari builder ini. */
  addText(text, opts = {}) {
    const message = opts.mentions?.length
      ? { extendedTextMessage: { text, contextInfo: { mentionedJid: opts.mentions } } }
      : { conversation: text };
    return this._push(message, opts);
  }

  /**
   * Pesan gambar buatan. Mengunggah betul-betul ke CDN WhatsApp (`client.message.upload`) agar media bisa
   * terbuka di sisi penerima — bukan sekadar metadata kosong seperti versi lama.
   */
  async addImage(source, opts = {}) {
    const buf = Buffer.isBuffer(source) ? source : Buffer.from(source);
    const up = await this.sock.client.message.upload(buf, {
      type: "image",
      mimetype: opts.mimetype || "image/jpeg"
    });
    const message = {
      imageMessage: {
        caption: opts.caption ?? "",
        mimetype: up.mimetype || "image/jpeg",
        url: up.url,
        directPath: up.directPath,
        mediaKey: up.mediaKey,
        fileSha256: up.fileSha256,
        fileEncSha256: up.fileEncSha256,
        fileLength: up.fileLength,
        mediaKeyTimestamp: up.mediaKeyTimestamp
      }
    };
    return this._push(message, opts);
  }

  /** Reaksi buatan ke entri `target` (hasil addText/addImage) dari builder yang sama. */
  addReaction(target, emoji, opts = {}) {
    const message = {
      reactionMessage: {
        key: target.key,
        text: emoji,
        senderTimestampMs: (opts.timestamp ?? Math.floor(Date.now() / 1e3)) * 1000
      }
    };
    return this._push(message, { ...opts, id: genId() });
  }

  /** Kirim bundel yang sudah disusun ke `toJids` (satu JID atau array), lewat `shareGroupHistory` resmi zapo-js. */
  async send(groupJid, toJids) {
    groupJid ||= this.groupJid;
    if (!groupJid?.endsWith("@g.us")) throw new Error(NOT_GROUP);
    if (!this.messages.length)
      throw new Error("Builder kosong: tambahkan pesan dengan addText/addImage/addReaction dulu.");
    const list = (Array.isArray(toJids) ? toJids : [toJids]).filter(Boolean);
    if (!list.length)
      throw new Error("toJids wajib diisi (anggota grup yang akan menerima bundel).");
    if (typeof this.sock.client?.message?.shareGroupHistory !== "function") {
      throw new Error("zapo-js versi ini tidak mengekspos client.message.shareGroupHistory.");
    }
    return this.sock.client.message.shareGroupHistory(groupJid, {
      toJids: list,
      messages: this.messages
    });
  }
}

export default CFC;

export { CFCBuilder, CFC };

export { cfcService };
