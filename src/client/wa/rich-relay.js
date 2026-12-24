// Relay pesan rich — SATU implementasi untuk semua jalur (serialize, msg-builder, unified/airich, a2ui, sock.relayRichMessage).
// Alur (sama dengan relayRichMessage acuan): relay pesan apa adanya → relay EDIT (id baru, botForwardedMessage→protocolMessage
// MESSAGE_EDIT menunjuk id pesan pertama) sehingga bubble tidak menampilkan "verifikasi signature".
import * as wa from "@/client/wa/index.js";
import { hasUnified } from "@/client/rich-native.js";

import { RT } from "@/core/runtime.js";
// semua rich (native, unified, bloks) di-edit susulan agar bubble tidak minta verifikasi; signature <bot> hanya untuk unifiedResponse
const hasRichPayload = m =>
  Boolean(
    hasUnified(m) ||
    m?.botForwardedMessage?.message?.richResponseMessage ||
    m?.richResponseMessage ||
    m?.interactiveMessage?.bloksWidget ||
    m?.viewOnceMessage?.message?.interactiveMessage?.bloksWidget
  );
// tanda tangan (signature) hanya untuk richResponseMessage, bukan bloks
const needsSignature = m => hasUnified(m);

const newMsgId = (sock, jid) =>
  typeof wa.newId === "function"
    ? wa.newId(sock.user?.id || jid)
    : Math.random().toString(16).slice(2).toUpperCase().padEnd(32, "0");

// isi edit = pesan DALAM botForwardedMessage (sama dengan acuan: editedMessage: msg.message.botForwardedMessage.message)
// AIRich 4.7: editedMessage = SELURUH pesan (messageContextInfo + botForwardedMessage). Contoh ipleak memakai isi dalamnya saja.
// Bawaan mengikuti 4.7 (lebih baru); RICH_EDIT_INNER=1 memakai isi dalam saja.
const innerOf = message =>
  RT.rich.editInner ? (message?.botForwardedMessage?.message ?? message) : message;

const editEnvelope = (jid, id, message) =>
  wa.proto.Message.fromObject({
    botForwardedMessage: {
      message: {
        protocolMessage: {
          key: { remoteJid: jid, fromMe: true, id },
          type: wa.proto.Message.ProtocolMessage.Type.MESSAGE_EDIT,
          editedMessage: innerOf(message)
        }
      }
    }
  });

/**
 * @param sock     socket/facade dengan relayMessage
 * @param fullMsg  { key:{id}, message } (hasil buildMsg)
 * @param options  { useCachedGroupMetadata, statusJidList, additionalNodes, relayOptions, bypassDownload, forceRichEdit }
 */
const EDIT_DELAY = RT.rich.editDelay; // jeda sebelum edit susulan (ms)
const sleep = ms => new Promise(r => setTimeout(r, ms));
// negative ack dari server (mis. error=479): node <bot> ditolak → coba lagi tanpa signature
const isNack = e => /negative publish ack|error=4\d\d|ack/i.test(String(e?.message ?? e));
// ingat mode yang berhasil per jenis chat agar relay berikutnya tidak membuang satu percobaan
const modeFor = new Map(); // "group"|"private" → "signed"|"plain"
const kindOf = jid => (String(jid).endsWith("@g.us") ? "group" : "private");

// chat pribadi berjid @lid: kirim ke nomor (PN) bila bisa dipetakan; relay rich ke LID sering ditolak/diam di DM
async function pnTarget(sock, jid) {
  if (!String(jid).endsWith("@lid")) return jid;
  try {
    const { lidToPn } = await import("@/client/serialize.js");
    const pn = await lidToPn(jid, sock, null, []);
    if (pn && !String(pn).endsWith("@lid")) return pn;
  } catch {}
  return jid;
}

async function relayRichMessage(sock, jid, fullMsg, options = {}) {
  jid = await pnTarget(sock, jid);
  const relayOpts = {
    messageId: fullMsg.key.id,
    useCachedGroupMetadata: options.useCachedGroupMetadata,
    statusJidList: options.statusJidList,
    additionalNodes: options.additionalNodes,
    ...(options.relayOptions ?? {})
  };
  const hasRich = hasRichPayload(fullMsg.message);
  // metadata bot tambahan dari config (RT.rich.botMetadata / .verification) digabung ke messageContextInfo.botMetadata
  const extra = RT.rich.botMetadata;
  if (hasRich && extra && typeof extra === "object" && fullMsg.message) {
    const mci = (fullMsg.message.messageContextInfo ||= {});
    mci.botMetadata = { ...(mci.botMetadata ?? {}), ...extra };
  }
  if (hasRich && RT.rich.verification && fullMsg.message) {
    const mci = (fullMsg.message.messageContextInfo ||= {});
    const bm = (mci.botMetadata ||= {});
    bm.verificationMetadata = { ...(bm.verificationMetadata ?? {}), ...RT.rich.verification };
  }
  const signed = {
    ...relayOpts,
    additionalNodes: wa.signNodes(relayOpts.additionalNodes, wa.richSignOn(options))
  };
  const kind = kindOf(jid);
  // urutan percobaan: signature <bot> lebih dulu (kecuali sebelumnya terbukti ditolak), lalu polos persis acuan
  const order =
    needsSignature(fullMsg.message) && modeFor.get(kind) !== "plain"
      ? [
          ["signed", signed],
          ["plain", relayOpts]
        ]
      : [["plain", relayOpts]];
  let used = "plain";
  let lastErr;
  for (const [name, opts] of order) {
    try {
      await sock.relayMessage(jid, fullMsg.message, opts);
      used = name;
      lastErr = null;
      break;
    } catch (e) {
      lastErr = e;
      // satu-satunya rung terakhir yang boleh menghentikan tangga; rung awal gagal karena apa pun → coba rung berikutnya
      if (name === order.at(-1)[0]) break;
      console.warn(
        `[rich] relay ${name} ditolak (${e?.message || e})${name === "signed" ? " → coba tanpa signature" : ""}`
      );
    }
  }
  if (lastErr) {
    console.warn(`[rich] gagal kirim (${kind}) ke ${jid}: ${lastErr?.message || lastErr}`);
    throw lastErr;
  }
  if (needsSignature(fullMsg.message)) modeFor.set(kind, used);
  if (RT.rich.debug)
    console.log(`[ RICH ] terkirim (${kind}, ${used}) ${fullMsg.key.id} → ${jid}`);

  if (options.bypassDownload !== false && (options.forceRichEdit || hasRich)) {
    try {
      // beri waktu server memproses pesan pertama sebelum edit menunjuknya
      if (EDIT_DELAY > 0) await sleep(options.editDelay ?? EDIT_DELAY);
      const mkEdit = () =>
        wa.buildMsg(jid, editEnvelope(jid, fullMsg.key.id, fullMsg.message), {
          userJid: sock.user?.id,
          messageId: newMsgId(sock, jid)
        });
      let editMsg = mkEdit();
      try {
        await sock.relayMessage(jid, editMsg.message, { ...relayOpts, messageId: editMsg.key.id });
      } catch (e) {
        if (!isNack(e) || used !== "signed") throw e;
        await sleep(300);
        editMsg = mkEdit(); // id baru; edit juga membawa node <bot> bila relay pertama memakainya
        await sock.relayMessage(jid, editMsg.message, { ...signed, messageId: editMsg.key.id });
      }
      if (RT.rich.debug) console.log(`[ RICH ] edit terkirim ${editMsg.key.id} → ${fullMsg.key.id}`);
    } catch (e) {
      // edit susulan opsional: gagal tidak boleh menggagalkan pengiriman utama
      console.warn("[rich] edit susulan gagal:", e?.message || e);
    }
  }
  return fullMsg;
}

export { relayRichMessage, relayRichMessage as relayRich, editEnvelope, hasRichPayload, newMsgId };
