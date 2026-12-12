import * as wa from "@/client/wa/index.js";

// Label/tag anggota grup (member tag) — dikirim sebagai protocolMessage GROUP_MEMBER_LABEL_CHANGE.
const CLEAR = /^(hapus|delete|del|off|reset)$/i;
const clean = (s = "") =>
  String(s)
    .replaceAll(/https?:\/\/\S+/gi, "")
    .replaceAll(/[^\p{L}\p{N} ]/gu, "")
    .replaceAll(/\s+/g, " ")
    .trim()
    .slice(0, 30)
    .trim();

export default {
  name: "label",
  aliases: ["membertag", "setlabel", "tagbot"],
  description: "Atur label/tag bot di grup (Owner)",
  category: "Owner",
  owner: true,
  group: true,
  async execute({ sock, ctx }) {
    const { admin, clear, _: rest } = ctx.flags({ admin: false, clear: false });
    const del = clear || (!admin && CLEAR.test(String(rest).trim()));
    const label = del ? "" : clean(rest);
    if (!rest && !admin && !clear)
      return ctx.usage(
        `${ctx.prefix}label <teks> [--admin]`,
        `Contoh: ${ctx.prefix}label Official Bot --admin\n${ctx.prefix}label hapus  (hapus tag)`
      );
    if (!del && !label && !admin)
      return ctx.fail(
        "Tag tidak valid. Pakai huruf/angka saja, maks 30 karakter, tanpa link/simbol."
      );

    try {
      const memberLabel = { label, labelTimestamp: Math.floor(Date.now() / 1e3) };
      if (admin) memberLabel.showAdminBadge = true;
      const message = wa.proto.Message.fromObject({
        protocolMessage: {
          type: wa.proto.Message.ProtocolMessage.Type.GROUP_MEMBER_LABEL_CHANGE,
          memberLabel
        }
      });
      if (admin && message.protocolMessage?.memberLabel?.showAdminBadge !== true)
        throw new Error("Proto belum mendukung showAdminBadge.");
      await sock.relayMessage(ctx.chat, message, {
        additionalNodes: [
          {
            tag: "meta",
            attrs: { tag_reason: del ? "user_delete" : "user_update", appdata: "member_tag" }
          }
        ]
      });
      await ctx.react(del ? "🗑️" : "🏷️").catch(() => {});
      const lines = del
        ? ["Permintaan hapus tag dikirim (eksperimental)."]
        : [`Permintaan set tag dikirim: ${label ? `*${label}*` : "_(kosong)_"}`];
      if (admin) lines.push("Tanda Admin: *diminta aktif*");
      if (!ctx.isBotAdmin) lines.push("⚠️ Bot belum admin grup; tanda Admin mungkin tidak tampil.");
      lines.push("_Terkirim belum menjamin WhatsApp menerima perubahan. Cek info grup._");
      return ctx.ok(lines.join("\n"));
    } catch (e) {
      await ctx.react("❌").catch(() => {});
      return ctx.fail(`Gagal mengirim perubahan label: ${e.message}`);
    }
  }
};
