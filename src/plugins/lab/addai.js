// Tambahkan Meta AI (bot) ke grup.
export default {
  name: "addai",
  aliases: ["addmetaai"],
  description: "Tambahkan Meta AI ke grup ini",
  category: "Group",
  group: true,
  admin: true,
  botAdmin: true,
  async execute({ ctx, sock }) {
    try {
      await sock.groupParticipantsUpdate(ctx.chat, ["867051314767696@bot"], "add");
      await ctx.ok("Meta AI ditambahkan ke grup ✅");
    } catch (e) {
      await ctx.fail(`Gagal menambah Meta AI: ${e?.message || e}`);
    }
  }
};
