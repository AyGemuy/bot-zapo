// Pembantu kecil untuk plugin lab (list/poll gambar/sticker/rich widget). Semua lewat sock.relayMessage.
import crypto from "node:crypto";

import * as wa from "@/client/wa/index.js";
import { relayRich } from "@/client/wa/rich-relay.js";

export const bizList = type => ({
  tag: "biz",
  attrs: {},
  content: [{ tag: "list", attrs: { v: "2", type } }]
});

export const bizMixed = () => ({
  tag: "biz",
  attrs: {},
  content: [
    {
      tag: "interactive",
      attrs: { type: "native_flow", v: "1" },
      content: [{ tag: "native_flow", attrs: { v: "9", name: "mixed" } }]
    }
  ]
});

export const secret = () => crypto.randomBytes(32);
export const sha256 = b => crypto.createHash("sha256").update(b).digest();
export const newId = sock => wa.newId(sock.user?.id);

/** Kirim rich (botForwardedMessage + richResponseMessage) lalu edit susulan — via relayRich yang sama dengan semua jalur lain. */
export async function sendRichRaw(sock, jid, richResponseMessage, { quoted, mentions } = {}) {
  const message = {
    messageContextInfo: { messageSecret: secret() },
    botForwardedMessage: { message: { richResponseMessage } }
  };
  const id = newId(sock);
  void quoted;
  void mentions;
  return relayRich(sock, jid, { key: { id, remoteJid: jid, fromMe: true }, message }, {});
}

export const unifiedData = obj => ({
  messageType: 1,
  unifiedResponse: { data: Buffer.from(JSON.stringify(obj)).toString("base64") },
  contextInfo: { forwardingScore: 1, isForwarded: true, forwardOrigin: 4 }
});

export const section = primitive => ({
  view_model: { primitive, __typename: "GenAISingleLayoutViewModel" }
});
