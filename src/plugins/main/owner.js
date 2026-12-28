export default {
  name: "owner",
  aliases: ["creator", "developer", "dev"],
  description: "Kirim kontak owner beserta pesan rich (tanpa tombol)",
  category: "Main",
  async execute({ sock, ctx, msg, app }) {
    try {
      await ctx.react("⏳");
      const botName = app.config?.name || "bot-zapo";
      const userName = ctx.pushname || ctx.sender.split("@")[0];
      const rawOwners = [
        ...(Array.isArray(app.config?.owner)
          ? app.config.owner.flat(Infinity)
          : [app.config?.owner]),
        app.config?.author?.number
      ].filter(Boolean);
      const uniqueOwners = [
        ...new Set(rawOwners.map(v => String(v).replaceAll(/\D/g, "")).filter(Boolean))
      ];
      if (!uniqueOwners.length) {
        return ctx.fail("Daftar nomor owner belum dikonfigurasi di `app.config.owner`.");
      }
      const mainOwnerNum = uniqueOwners[0];
      const ownerNameTag = app.config?.author?.name || `${botName} Developer`;
      const contactsData = uniqueOwners.map((num, idx) => {
        const ownerName = idx === 0 ? ownerNameTag : `${botName} Co-Owner #${idx}`;
        return [num, ownerName];
      });
      await ctx.send.contact(contactsData, {
        quoted: msg
      });
      const link = `https://wa.me/${mainOwnerNum}`;
      const photo = app.config?.media?.banner1 || app.config?.media?.banner2 || "https://files.catbox.moe/g2e6i5.jpg";
      const rows = [
        ["Nama", ownerNameTag],
        ["Nomor", `+${mainOwnerNum}`],
        ["Total Dev", `${uniqueOwners.length} pengelola`]
      ];
      try {
        // bentuk yang sama dengan .ping: rich native tanpa tombol dan tanpa metadata verifikasi
        await sock.sendRichFromObject(
          ctx.chat || ctx.id,
          {
            title: `👑 Owner ${botName}`,
            parts: [
              { type: "image", url: photo },
              { type: "text", content: `Hai ${userName}, ini kontak resmi pengembang *${botName}*.` },
              { type: "table", table: [["Info", "Keterangan"], ...rows] },
              { type: "text", content: `Chat: ${link}` },
              { type: "tip", content: "Dilarang spam atau menelepon tanpa izin." }
            ]
          },
          { quoted: msg, native: true }
        );
      } catch (e) {
        console.warn("[OWNER] rich gagal, pakai teks:", e?.message || e);
        await ctx.reply(`👑 Owner ${botName}\n\n${rows.map(([k, v]) => `• ${k}: ${v}`).join("\n")}\n\nChat: ${link}`, { noButtons: true });
      }
      await ctx.react("✅");
    } catch (e) {
      console.error("[OWNER CMD ERROR]:", e);
      await ctx.react("❌");
      ctx.fail(`Gagal mengirim kontak owner: ${e.message}`);
    }
  }
};
