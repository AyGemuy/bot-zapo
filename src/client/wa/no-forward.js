// Label "Diteruskan (berkali-kali)" dibuang dari semua pesan keluar, di satu titik (client/wa/send.js).
// Pengecualian: menu yang disetel memakai saluran palsu (forwardedNewsletterMessageInfo),
// atau pemilik menyalakan label diteruskan untuk semua balasan (brand.forwarded).
import { AsyncLocalStorage } from "node:async_hooks";
import * as brand from "@/ui/brand.js";

const menuScope = new AsyncLocalStorage();
/** jalankan pengiriman menu: saluran palsu yang disetel di menu tetap dipakai */
export const asMenu = fn => menuScope.run(true, fn);

const FORWARD = ["isForwarded", "forwardingScore", "forwardOrigin", "forwardedNewsletterMessageInfo", "forwardedAiBotMessageInfo", "botMessageSharingInfo"];

function cleanContext(ci, { rich, menu }) {
  if (menu && ci.forwardedNewsletterMessageInfo) return ci;
  // rich butuh penanda "dari AI" agar tampil; cukup diturunkan supaya tidak jadi "berkali-kali"
  if (rich) {
    if (!(ci.forwardingScore > 1) && !ci.forwardedNewsletterMessageInfo) return ci;
    const { forwardedNewsletterMessageInfo: _n, botMessageSharingInfo: _s, ...rest } = ci;
    return { ...rest, forwardingScore: 1 };
  }
  if (!FORWARD.some(k => k in ci)) return ci;
  const out = { ...ci };
  for (const k of FORWARD) delete out[k];
  return out;
}

const walkable = v => v && typeof v === "object" && !ArrayBuffer.isView(v) && (Array.isArray(v) || Object.getPrototypeOf(v) === Object.prototype || Object.getPrototypeOf(v) === null || v.constructor?.name === "Message" || typeof v.toJSON === "function");

/** salinan hanya pada jalur yang berubah; objek asli (mis. config) tidak disentuh */
function strip(node, state, depth = 0) {
  if (!walkable(node) || depth > 12) return node;
  let copy = null;
  const set = (k, v) => {
    copy ??= Array.isArray(node) ? [...node] : Object.assign(Object.create(Object.getPrototypeOf(node)), node);
    copy[k] = v;
  };
  for (const k of Object.keys(node)) {
    if (k === "quotedMessage") continue; // isi kutipan (termasuk fake quote) dibiarkan
    let v = node[k];
    if (k === "contextInfo" && v && typeof v === "object") {
      const cleaned = cleanContext(v, state);
      if (cleaned !== v) set(k, cleaned);
      continue;
    }
    const next = strip(v, k === "richResponseMessage" ? { ...state, rich: true } : state, depth + 1);
    if (next !== v) set(k, next);
  }
  return copy ?? node;
}

export function noForward(content) {
  try {
    if (brand.brandSettings().forwarded) return content;
  } catch {}
  return strip(content, { rich: false, menu: menuScope.getStore() === true });
}
