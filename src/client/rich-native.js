// Rich NATIVE — format yang sama dengan relayMessage acuan (richResponseMessage.submessages saja).
// Tanpa `unifiedResponse`, tanpa messageContextInfo/botMetadata, tanpa edit susulan → bubble tampil langsung,
// tidak muncul "WhatsApp tidak bisa memverifikasi keamanan media ini. Unduh".
// Matikan (kembali ke format lama) dengan RT.rich.native=false (src/core/runtime.js) atau opsi kirim { native:false }.

import { WA_BOT_KNOWN_JIDS } from "zapo-js/protocol";
import { getRichSetting } from "@/client/wa/rich-compat.js";

import { RT } from "@/core/runtime.js";
// bot jid bawaan zapo-js (HATCH_FBID = 1807055946647697@bot, sama dengan kode acuan)
export const NATIVE_BOT_JID = RT.rich.botJid || WA_BOT_KNOWN_JIDS.HATCH_FBID;
export const NATIVE_FORWARD_ORIGIN = 5;

export const nativeOn = o => {
  if (o?.native !== undefined) return o.native !== false && RT.rich.native;
  return getRichSetting().format !== "unified" && RT.rich.native;
};

/** Markdown tautan/latex/sitasi ala builder → teks biasa yang terbaca di submessage. */
export function readable(text) {
  return String(text ?? "")
    .replaceAll(/\[([^\]]*)\]\(!?(https?:[^)\s]+)\)/g, (_, l, u) =>
      l.trim() ? `${l.trim()}: ${u}` : u
    )
    .replaceAll(/\[([^\]]*)\]<[^>]*>/g, (_, l) => l)
    .replaceAll(/\{\{KARL_[A-Z]+_\d+\}\}|\{\{\/KARL_[A-Z]+_\d+\}\}/g, "");
}

/** true bila pesan rich memuat unifiedResponse (HTML/bloks) — hanya itu yang butuh signature + edit susulan. */
export const hasUnified = m =>
  Boolean(
    (m?.botForwardedMessage?.message?.richResponseMessage || m?.richResponseMessage)
      ?.unifiedResponse?.data?.length
  );

/** Sections memuat primitive HTML (minigame, ping, yttest) → tidak bisa dijadikan submessage. */
export const sectionsHaveHtml = sections =>
  (sections ?? []).some(s => /Html/.test(String(s?.view_model?.primitive?.__typename ?? "")));

export const nativeForward = () => ({
  forwardingScore: 1,
  isForwarded: true,
  forwardedAiBotMessageInfo: { botJid: NATIVE_BOT_JID },
  forwardOrigin: NATIVE_FORWARD_ORIGIN
});
