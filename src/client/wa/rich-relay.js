// Relay pesan rich — SATU implementasi untuk semua jalur (serialize, msg-builder, unified/airich, a2ui, sock.relayRichMessage).
// Alur (sama dengan relayRichMessage acuan): relay pesan apa adanya → relay EDIT (id baru, botForwardedMessage→protocolMessage
// MESSAGE_EDIT menunjuk id pesan pertama) sehingga bubble tidak menampilkan "verifikasi signature".
import * as wa from "@/client/wa/index.js";
import { hasUnified } from "@/client/rich-native.js";
import { fromPc, getRichSetting, richToText, toCommonFormat } from "@/client/wa/rich-compat.js";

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
const needsSignature = m => hasUnified(m) && Boolean(m?.messageContextInfo?.botMetadata);

const newMsgId = (sock, jid) =>
  typeof wa.newId === "function"
    ? wa.newId(sock.user?.id || jid)
    : Math.random().toString(16).slice(2).toUpperCase().padEnd(32, "0");

// isi edit = pesan DALAM botForwardedMessage (sama dengan acuan: editedMessage: msg.message.botForwardedMessage.message)
// AIRich 4.7: editedMessage = SELURUH pesan (messageContextInfo + botForwardedMessage). Contoh ipleak memakai isi dalamnya saja.
// Bawaan mengikuti 4.7 (lebih baru); RICH_EDIT_INNER=1 memakai isi dalam saja.
const innerOf = (message, inner = RT.rich.editInner) =>
  inner ? (message?.botForwardedMessage?.message ?? message) : message;

const editEnvelope = (jid, id, message, inner) =>
  wa.proto.Message.fromObject({
    botForwardedMessage: {
      message: {
        protocolMessage: {
          key: { remoteJid: jid, fromMe: true, id },
          type: wa.proto.Message.ProtocolMessage.Type.MESSAGE_EDIT,
          editedMessage: innerOf(message, inner)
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
  const setting = { ...getRichSetting(), ...(options.richSetting ?? {}) };
  const copy = setting.pc !== "mati" && fromPc(jid) ? richToText(fullMsg.message) : "";
  jid = await pnTarget(sock, jid);
  if (copy && setting.pc === "teks") {
    await sock.relayMessage(jid, { extendedTextMessage: { text: copy } }, { messageId: fullMsg.key.id });
    return fullMsg;
  }
  const common = setting.format !== "lama";
  if (common) options = { ...options, additionalNodes: toCommonFormat(jid, fullMsg.message, options.additionalNodes) };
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
    !common && needsSignature(fullMsg.message) && modeFor.get(kind) !== "plain"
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
  if (!common && needsSignature(fullMsg.message)) modeFor.set(kind, used);
  if (RT.rich.debug)
    console.log(`[ RICH ] terkirim (${kind}, ${used}) ${fullMsg.key.id} → ${jid}`);

  // auto: rich "native" (submessages saja, tanpa unifiedResponse/bloks) tidak perlu diedit
  // native (tanpa botMetadata) = tampil langsung → tidak perlu edit susulan, walau membawa unifiedResponse (HTML) sebagai wadah
  const nativeOnly =
    hasRich &&
    !fullMsg.message?.messageContextInfo?.botMetadata &&
    !fullMsg.message?.interactiveMessage?.bloksWidget &&
    !fullMsg.message?.viewOnceMessage?.message?.interactiveMessage?.bloksWidget;
  const wantEdit =
    setting.edit === "mati" ? false : setting.edit === "auto" ? options.forceRichEdit || (hasRich && !nativeOnly) : options.forceRichEdit || hasRich;
  const inner = setting.edit === "isi" ? true : setting.edit === "penuh" ? false : undefined;
  if (options.bypassDownload !== false && wantEdit) {
    try {
      // beri waktu server memproses pesan pertama sebelum edit menunjuknya
      if (EDIT_DELAY > 0) await sleep(options.editDelay ?? EDIT_DELAY);
      const mkEdit = () =>
        wa.buildMsg(jid, editEnvelope(jid, fullMsg.key.id, fullMsg.message, inner), {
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
  if (copy) {
    try {
      await sock.relayMessage(jid, { extendedTextMessage: { text: copy } }, { messageId: newMsgId(sock, jid) });
    } catch (e) {
      console.warn("[rich] salinan teks gagal:", e?.message || e);
    }
  }
  return fullMsg;
}

export { relayRichMessage, relayRichMessage as relayRich, editEnvelope, hasRichPayload, newMsgId };
