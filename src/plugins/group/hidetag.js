// .hidetag / .tagall / .totag — tag semua anggota dengan jenis pesan apa pun.
// Pesan yang direply (atau dikirim bersama perintah) disalin proto-nya apa adanya lalu diberi mentionedJid,
// sehingga media, dokumen, stiker, VN, kontak, lokasi, dsb. tidak perlu diunduh/unggah ulang.
import { buildMsg } from "@/client/wa/index.js";
import { findContent, retext, taggable } from "@/client/wa/reuse.js";

export default {
  name: "hidetag",
  aliases: ["ht", "h", "totag", "tagall"],
  description: "Tag seluruh anggota grup (teks, foto, video, VN, stiker, dokumen, polling, dll.)",
  category: "Group",
  group: true,
  admin: true,
  example: ".hidetag Pengumuman  |  reply pesan apa pun + .totag  |  .tagall Kumpul",
  async execute({ sock, ctx, msg, isOwner }) {
    if (!ctx.isGroup) return ctx.msg("group");
    if (!ctx.isAdmin && !isOwner && !ctx.isOwner) return ctx.msg("admin");
    const members = (ctx.participants || []).map(p => p.jid || p.phoneNumber || p.id).filter(Boolean);
    if (!members.length) return ctx.fail("Gagal membaca daftar peserta grup.");
    const text = String(ctx.query ?? "").trim();
    const all = ctx.cmd === "tagall";
    const list = all ? members.map((j, i) => `${i + 1}. @${j.split("@")[0]}`).join("\n") : "";
    await ctx.react("⏳");

    const quoted = ctx.quoted ? findContent(ctx.quoted.rawMessage ?? ctx.quoted.message) : null;
    const own = ctx.hasOwnMedia ? findContent(msg.message) : null;
    const source = quoted ?? own;
    const send = async content => {
      const full = buildMsg(ctx.id, content, { userJid: sock.user?.id });
      await sock.relayMessage(ctx.id, full.message, { messageId: full.key.id });
    };
    const caption = extra => [extra, list].filter(Boolean).join("\n\n");

    if (source?.type.startsWith("pollCreationMessage")) {
      const poll = source.node;
      await sock.sendMessage(ctx.id, {
        poll: {
          name: text || poll.name,
          values: (poll.options ?? []).map(o => o.optionName),
          selectableCount: poll.selectableOptionsCount || 1
        },
        mentions: members
      });
      if (all) await send(taggable("conversation", caption(""), members));
    } else if (source) {
      // teks perintah menggantikan caption/isi; tanpa teks, isi asli dipertahankan
      const original = retext(source.type, source.node);
      // media yang dikirim bersama perintah: captionnya adalah perintah itu sendiri, jadi selalu diganti
      const next = !quoted || text ? caption(text) : all ? caption(original.text) : null;
      const applied = next == null ? original : retext(source.type, source.node, next);
      // jenis tanpa caption (stiker, VN, kontak, …): daftar/teks dikirim sebagai pesan kedua
      await send(taggable(source.type, applied.node, members));
      if (!applied.editable && (all || text)) await send(taggable("conversation", caption(text), members));
    } else {
      const body = caption(text || ctx.quoted?.text || "📢 Pengumuman");
      await send(taggable("conversation", body, members));
    }
    await ctx.react("✅");
  }
};
