// .edit <teks baru> — ubah pesan milik bot yang direply: teks, caption foto/video/dokumen, tombol, dan list.
// Batas WhatsApp: hanya ±15 menit sejak dikirim; stiker, VN/audio, kontak, lokasi, dan polling tidak punya teks untuk diubah.
import { findContent, retext } from "@/client/wa/reuse.js";

export default {
  name: "edit",
  aliases: ["editmsg", "editpesan", "ubah"],
  description: "Edit pesan bot yang direply (teks atau caption)",
  category: "Tools",
  example: "reply pesan bot + .edit teks baru",
  async execute({ sock, ctx, msg, isOwner }) {
    // hanya owner / admin grup: mencegah orang lain membuat bot "berkata" sesuatu
    if (!isOwner && !ctx.isOwner && !(ctx.isGroup && ctx.isAdmin)) return ctx.msg(ctx.isGroup ? "admin" : "owner");
    const q = ctx.quoted;
    const text = String(ctx.query ?? "").trim();
    if (!q?.id || !text) return ctx.usage("Reply pesan bot lalu ketik: .edit teks baru");
    if (!(q.fromMe ?? q.isFromMe ?? q.key?.fromMe)) return ctx.fail("Hanya pesan yang dikirim bot yang bisa diedit.");
    const source = findContent(q.rawMessage ?? q.message);
    if (!source) return ctx.fail("Isi pesan itu tidak terbaca.");
    const next = retext(source.type, source.node, text);
    if (!next.editable)
      return ctx.fail(`Pesan jenis ${source.type.replace(/Message.*/, "")} tidak punya teks yang bisa diedit.`);
    const editedMessage =
      source.type === "conversation" ? { conversation: next.node } : { [source.type]: next.node };
    const chat = ctx.id ?? msg.key.remoteJid;
    await sock.relayMessage(chat, editedMessage, { editKey: { id: q.id } });
    await ctx.react("✅");
  }
};
