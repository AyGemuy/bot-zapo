// Undo send: tarik pesan terakhir bot di chat ini (maksimal 10 detik setelah terkirim)
import { undo } from "@/services/receipts.js";

export default {
  name: "undo",
  aliases: ["tarik", "unsend"],
  description: "Tarik pesan terakhir bot (dalam 10 detik)",
  example: ".undo",
  category: "Main",
  cooldown: 3,
  async execute({ ctx, sock, isOwner }) {
    if (ctx.isGroup && !ctx.isAdmin && !isOwner) return ctx.fail("Hanya admin/owner yang bisa menarik pesan bot di grup.");
    const r = await undo(sock, ctx.id);
    if (!r.ok) return ctx.fail(r.why);
  }
};
