// Memakai ulang isi pesan yang sudah ada (tanpa unduh/unggah): dipakai .hidetag/.tagall/.totag dan .edit.

const WRAPPERS = [
  "ephemeralMessage",
  "documentWithCaptionMessage",
  "editedMessage",
  "botForwardedMessage",
  "deviceSentMessage",
  "associatedChildMessage",
  "lottieStickerMessage"
];
const SKIP = new Set(["messageContextInfo", "senderKeyDistributionMessage", "protocolMessage", "reactionMessage"]);
const CAPTIONED = ["imageMessage", "videoMessage", "documentMessage"];

/** { type, node } isi utama pesan. View-once sengaja TIDAK dibuka agar tetap sekali lihat. */
export function findContent(message, depth = 0) {
  if (!message || typeof message !== "object" || depth > 6) return null;
  for (const w of WRAPPERS) {
    const inner = message[w]?.message ?? (w === "deviceSentMessage" ? message[w]?.message : null);
    if (inner) return findContent(inner, depth + 1);
  }
  if (typeof message.conversation === "string" && message.conversation)
    return { type: "conversation", node: message.conversation };
  const type = Object.keys(message).find(
    k => !SKIP.has(k) && message[k] && typeof message[k] === "object" && /(Message(V\d+)?)$/.test(k)
  );
  return type ? { type, node: message[type] } : null;
}

/**
 * Baca atau ganti teks sebuah isi pesan. `editable` = jenis ini punya tempat untuk teks.
 * Tanpa `text`, isi dikembalikan apa adanya.
 */
export function retext(type, node, text) {
  const set = text !== undefined;
  if (type === "conversation") return { node: set ? text : node, text: node, editable: true };
  if (type === "extendedTextMessage")
    return { node: set ? { ...node, text } : node, text: node.text ?? "", editable: true };
  if (CAPTIONED.includes(type))
    return { node: set ? { ...node, caption: text } : node, text: node.caption ?? "", editable: true };
  if (type === "interactiveMessage")
    return {
      node: set ? { ...node, body: { ...node.body, text } } : node,
      text: node.body?.text ?? "",
      editable: true
    };
  if (type === "buttonsMessage")
    return { node: set ? { ...node, contentText: text } : node, text: node.contentText ?? "", editable: true };
  if (type === "listMessage")
    return { node: set ? { ...node, description: text } : node, text: node.description ?? "", editable: true };
  return { node, text: "", editable: false };
}

/** Isi pesan baru dengan mention tersembunyi (contextInfo lama, termasuk kutipan, dibuang). */
export function taggable(type, node, mentionedJid) {
  if (type === "conversation") return { extendedTextMessage: { text: node, contextInfo: { mentionedJid } } };
  // bungkus (view-once dll.): contextInfo harus ada di isi dalamnya
  if (node.message) {
    const inner = findContent(node.message);
    if (inner) return { [type]: { ...node, message: taggable(inner.type, inner.node, mentionedJid) } };
  }
  return { [type]: { ...node, contextInfo: { mentionedJid } } };
}
