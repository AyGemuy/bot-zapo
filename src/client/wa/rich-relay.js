// Relay pesan rich — SATU implementasi untuk semua jalur (serialize, msg-builder, unified/airich, a2ui, sock.relayRichMessage).
// Alur (sama dengan relayRichMessage acuan): relay pesan apa adanya → relay EDIT (id baru, botForwardedMessage→protocolMessage
// MESSAGE_EDIT menunjuk id pesan pertama) sehingga bubble tidak menampilkan "verifikasi signature".
import * as wa from "@/client/wa/index.js";
import { hasUnified } from "@/client/rich-native.js";

// rich NATIVE (submessages saja) tidak butuh signature/edit; hanya unifiedResponse (HTML) & bloks yang butuh
const hasRichPayload = m =>
  Boolean(
    hasUnified(m) ||
    m?.interactiveMessage?.bloksWidget ||
    m?.viewOnceMessage?.message?.interactiveMessage?.bloksWidget
  );
// tanda tangan (signature) hanya untuk richResponseMessage, bukan bloks
const needsSignature = m => hasUnified(m);

const newMsgId = (sock, jid) =>
  typeof wa.newId === "function"
    ? wa.newId(sock.user?.id || jid)
    : Math.random().toString(16).slice(2).toUpperCase().padEnd(32, "0");

const editEnvelope = (jid, id, message) =>
  wa.proto.Message.fromObject({
    botForwardedMessage: {
      message: {
        protocolMessage: {
          key: { remoteJid: jid, fromMe: true, id },
          type: wa.proto.Message.ProtocolMessage.Type.MESSAGE_EDIT,
          editedMessage: message
        }
      }
    }
  });

/**
 * @param sock     socket/facade dengan relayMessage
 * @param fullMsg  { key:{id}, message } (hasil buildMsg)
 * @param options  { useCachedGroupMetadata, statusJidList, additionalNodes, relayOptions, bypassDownload, forceRichEdit }
 */
async function relayRichMessage(sock, jid, fullMsg, options = {}) {
  const relayOpts = {
    messageId: fullMsg.key.id,
    useCachedGroupMetadata: options.useCachedGroupMetadata,
    statusJidList: options.statusJidList,
    additionalNodes: options.additionalNodes,
    ...(options.relayOptions ?? {})
  };
  const hasRich = hasRichPayload(fullMsg.message);
  // signature hanya di relay pertama; edit susulan memakai opsi dasar
  await sock.relayMessage(jid, fullMsg.message, {
    ...relayOpts,
    ...(needsSignature(fullMsg.message)
      ? { additionalNodes: wa.signNodes(relayOpts.additionalNodes, wa.richSignOn(options)) }
      : {})
  });
  if (options.bypassDownload !== false && (options.forceRichEdit || hasRich)) {
    try {
      const editMsg = wa.buildMsg(jid, editEnvelope(jid, fullMsg.key.id, fullMsg.message), {
        userJid: sock.user?.id,
        messageId: newMsgId(sock, jid)
      });
      await sock.relayMessage(jid, editMsg.message, { ...relayOpts, messageId: editMsg.key.id });
    } catch (e) {
      // edit susulan opsional: gagal tidak boleh menggagalkan pengiriman utama
      console.warn("[rich] edit susulan gagal:", e?.message || e);
    }
  }
  return fullMsg;
}

export { relayRichMessage, relayRichMessage as relayRich, editEnvelope, hasRichPayload, newMsgId };
