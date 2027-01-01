// Pembaca input terpadu untuk fitur AI: satu tempat yang mengerti SEMUA jenis pesan.
//   ctx.input = { text, caption, quotedText, prompt, kind, quotedKind, hasMedia, mediaKind, mime, fileName,
//                 location, contact, poll, label, parts }
// Aturan prompt (urut): teks setelah perintah → caption media pesan ini → teks/caption pesan yang di-reply.
// Jadi `.ai jelaskan` + gambar bercaption, reply gambar, reply dokumen, reply lokasi/kontak/polling semuanya terbaca.
import { unwrapMessage, msgText } from "@/client/serialize.js";

const KIND_LABEL = {
  text: "teks",
  image: "gambar",
  video: "video",
  audio: "audio",
  voice: "pesan suara",
  sticker: "stiker",
  document: "dokumen",
  location: "lokasi",
  liveLocation: "lokasi langsung",
  contact: "kontak",
  contacts: "kontak",
  poll: "polling",
  product: "produk",
  order: "pesanan",
  event: "acara",
  button: "pilihan tombol",
  list: "pilihan daftar",
  unknown: "pesan"
};

/** Jenis pesan dari kunci protobuf (setelah dibuka dari ephemeral/viewOnce/edited). */
function kindOf(message) {
  const m = unwrapMessage(message) || message || {};
  const has = k => m[k] != null;
  if (has("imageMessage")) return "image";
  if (has("videoMessage") || has("ptvMessage")) return "video";
  if (has("audioMessage")) return m.audioMessage?.ptt ? "voice" : "audio";
  if (has("stickerMessage") || has("lottieStickerMessage")) return "sticker";
  if (has("documentMessage") || has("documentWithCaptionMessage")) return "document";
  if (has("liveLocationMessage")) return "liveLocation";
  if (has("locationMessage")) return "location";
  if (has("contactMessage")) return "contact";
  if (has("contactsArrayMessage")) return "contacts";
  if (has("pollCreationMessage") || has("pollCreationMessageV2") || has("pollCreationMessageV3")) return "poll";
  if (has("productMessage")) return "product";
  if (has("orderMessage")) return "order";
  if (has("eventMessage")) return "event";
  if (has("buttonsResponseMessage") || has("templateButtonReplyMessage") || has("interactiveResponseMessage")) return "button";
  if (has("listResponseMessage")) return "list";
  return "text";
}

/** Ambil isi bermakna dari pesan non-teks (lokasi, kontak, polling, produk, acara) sebagai teks biasa. */
function describeNonText(message, kind) {
  const m = unwrapMessage(message) || message || {};
  if (kind === "location" || kind === "liveLocation") {
    const l = m.locationMessage || m.liveLocationMessage || {};
    const name = [l.name, l.address].filter(Boolean).join(", ");
    return { text: `Lokasi${name ? `: ${name}` : ""} (${l.degreesLatitude}, ${l.degreesLongitude})`, location: { lat: l.degreesLatitude, lng: l.degreesLongitude, name: l.name, address: l.address } };
  }
  if (kind === "contact") {
    const c = m.contactMessage || {};
    return { text: `Kontak: ${c.displayName || ""}`.trim(), contact: [{ name: c.displayName, vcard: c.vcard }] };
  }
  if (kind === "contacts") {
    const c = m.contactsArrayMessage?.contacts ?? [];
    return { text: `Kontak: ${c.map(x => x.displayName).filter(Boolean).join(", ")}`, contact: c.map(x => ({ name: x.displayName, vcard: x.vcard })) };
  }
  if (kind === "poll") {
    const p = m.pollCreationMessage || m.pollCreationMessageV2 || m.pollCreationMessageV3 || {};
    const opts = (p.options ?? []).map(o => o.optionName).filter(Boolean);
    return { text: `Polling: ${p.name || ""}${opts.length ? `\nPilihan: ${opts.join(" | ")}` : ""}`, poll: { name: p.name, options: opts } };
  }
  if (kind === "product") {
    const p = m.productMessage?.product || {};
    return { text: `Produk: ${[p.title, p.description].filter(Boolean).join(" - ")}` };
  }
  if (kind === "event") {
    const e = m.eventMessage || {};
    return { text: `Acara: ${[e.name, e.description].filter(Boolean).join(" - ")}` };
  }
  return { text: "" };
}

/**
 * Bangun ctx.input dari pesan sekarang + pesan yang di-reply.
 * @param {object} ctx konteks pesan (sudah diserialisasi)
 */
function buildInput(ctx = {}) {
  const ownRaw = ctx.rawMessage || ctx.message || ctx.msg?.message;
  const qRaw = ctx.quoted?.rawMessage || ctx.quoted?.message || ctx.quoted?.msg;
  const ownKind = ctx.mediaType && ctx.hasOwnMedia ? normKind(ctx.mediaType, ownRaw) : kindOf(ownRaw);
  const quotedKind = qRaw ? (ctx.quoted?.isMedia ? normKind(ctx.quoted.mediaType, qRaw) : kindOf(qRaw)) : null;

  // teks setelah perintah (yang diketik pengguna)
  const typed = String(ctx.query ?? "").trim();
  // caption media pesan ini (mis. gambar dengan caption ".ai jelaskan") → bagian setelah perintah sudah ada di `typed`
  const ownCaption = ctx.hasOwnMedia ? stripCommand(String(msgText(ownRaw) || "").trim(), ctx) : "";
  const ownNonText = ownKind && !["text", "image", "video", "audio", "voice", "sticker", "document", "button", "list"].includes(ownKind) ? describeNonText(ownRaw, ownKind) : null;

  // isi pesan yang di-reply: teks, caption, atau deskripsi (lokasi/kontak/polling)
  let quotedText = "";
  let extra = {};
  if (qRaw) {
    quotedText = String(ctx.quoted?.text || msgText(qRaw) || "").trim();
    if (!["text", "image", "video", "document", "audio", "voice", "sticker"].includes(quotedKind)) {
      const d = describeNonText(qRaw, quotedKind);
      if (d.text) quotedText = d.text; // lokasi/kontak/polling: cukup deskripsinya (tanpa nama ganda)
      extra = d;
    }
  }

  const hasMedia = Boolean(ctx.hasOwnMedia || ctx.quoted?.isMedia);
  const mediaKind = ctx.hasOwnMedia ? ownKind : ctx.quoted?.isMedia ? quotedKind : null;
  const parts = [];
  if (typed) parts.push(typed);
  else if (ownCaption && ownCaption !== typed) parts.push(ownCaption);
  if (ownNonText?.text) parts.push(ownNonText.text);
  const hasPrompt = parts.length > 0;
  if (quotedText) parts.push(hasPrompt ? `Konteks pesan yang dibalas:\n${quotedText}` : quotedText);

  return {
    text: typed,
    caption: ownCaption,
    quotedText,
    prompt: parts.join("\n\n").trim(),
    kind: ownKind,
    quotedKind,
    hasMedia,
    mediaKind,
    mime: ctx.mimetype || ctx.quoted?.mimetype || null,
    fileName: ctx.fileName || ctx.quoted?.fileName || null,
    location: ownNonText?.location || extra.location || null,
    contact: ownNonText?.contact || extra.contact || null,
    poll: ownNonText?.poll || extra.poll || null,
    label: KIND_LABEL[mediaKind || ownKind] || KIND_LABEL.unknown,
    /** Unduh media (pesan sendiri diutamakan, lalu pesan yang di-reply). */
    download: () => ctx.download?.() ?? Promise.resolve(null)
  };
}

/** Buang awalan perintah dari caption: ".ai jelaskan" → "jelaskan". Caption tanpa perintah dibiarkan. */
function stripCommand(text, ctx = {}) {
  const t = String(text || "").trim();
  const names = [ctx.cmd, ctx.command, ...(ctx.aliases ?? [])].filter(Boolean).map(x => String(x).toLowerCase());
  const first = t.split(/\s+/)[0] ?? "";
  const bare = first.replace(/^[.#!/]+/, "").toLowerCase();
  if (/^[.#!/]/.test(first) && (!names.length || names.includes(bare))) return t.slice(first.length).trim();
  return t;
}

function normKind(mediaType, raw) {
  const t = String(mediaType || "").toLowerCase();
  if (t === "ptt") return "voice";
  if (t === "audio") return kindOf(raw) === "voice" ? "voice" : "audio";
  if (["image", "video", "sticker", "document"].includes(t)) return t;
  return kindOf(raw);
}

export { buildInput, kindOf, KIND_LABEL, describeNonText };
