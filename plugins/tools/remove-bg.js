import * as exifMod from "@/media/exif.js";
export default {
  name: "removebg",
  aliases: ["nobg", "rmbg", "bgremove", "transparent"],
  description: "Hapus background gambar otomatis menggunakan AI (v18 & v12 Fallback via exif.js)",
  category: "Tools",
  limit: true,
  example: "reply/kirim gambar dengan .removebg atau .removebg --sticker",
  async execute({ sock, ctx, msg, app }) {
    try {
      const mime = (ctx.mimetype || ctx.quoted?.mimetype || "").toLowerCase();
      const mediaType = (ctx.mediaType || ctx.quoted?.mediaType || "").toLowerCase();
      const isMedia = ctx.isMedia || ctx.quoted?.isMedia || /image|sticker/i.test(mime);
      const prefix = ctx.prefix || ".";
      const botName = app.config?.name || "WudysoftBot";
      const botFooter = app.config?.footer || `${botName} • AI Image Tools`;
      if (!isMedia) {
        return ctx.reply(`–  *R E M O V E  B G*

Kirim atau balas (reply) gambar yang ingin dihapus latar belakangnya.

┌  ◦  *Format* : ${prefix}nobg
│  ◦  *To Sticker* : ${prefix}nobg --sticker
└  ◦  *Example* : reply gambar + ${prefix}nobg`);
      }
      await ctx.react("⏳");
      const downloadFn = ctx.quoted?.download || ctx.download;
      const buffer =
        typeof downloadFn === "function" ? await downloadFn.call(ctx.quoted || ctx) : null;
      if (!buffer || !Buffer.isBuffer(buffer)) {
        await ctx.react("❌");
        return ctx.fail("Gagal mengunduh gambar dari pesan WhatsApp.");
      }
      const transparentBuffer = await exifMod.removeBgBuffer(buffer);
      if (!transparentBuffer || transparentBuffer.length === buffer.length) {
        await ctx.react("❌");
        return ctx.fail("Gagal menghapus background gambar. Pastikan objek gambar terlihat jelas.");
      }
      const rawQuery = (ctx.query || ctx.args?.join(" ") || "").toLowerCase();
      const sendAsSticker = rawQuery.includes("--sticker") || rawQuery.includes("-s");
      if (sendAsSticker) {
        const exif = {
          packname: app.config?.name || "Wudysoft Bot",
          author: app.config?.author?.name || "Wudysoft",
          categories: ["✨"]
        };
        const stickerBuffer = await exifMod.writeExif(transparentBuffer, exif);
        await ctx.send.to(
          ctx.id,
          {
            sticker: stickerBuffer
          },
          {
            quoted: msg
          }
        );
        await ctx.react("✅");
        return;
      }
      const captionText = `–  *R E M O V E  B G*

┌  ◦  *Engine* : AI Background Remover
└  ◦  *Format* : PNG Transparent

Gunakan tombol di bawah untuk langsung mengubahnya menjadi stiker.`;
      const buttons = [
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "🖼️ Jadikan Stiker",
            id: `${prefix}s --nobg`
          })
        }
      ];
      if (typeof ctx.send.cta === "function") {
        await ctx.send.cta(captionText, botFooter, buttons, {
          title: `✦ Remove Background ✦`,
          media: transparentBuffer,
          quoted: msg
        });
      } else {
        await ctx.send.to(
          ctx.id,
          {
            image: transparentBuffer,
            caption: captionText,
            mimetype: "image/png"
          },
          {
            quoted: msg
          }
        );
      }
      await ctx.react("✅");
    } catch (error) {
      console.error("[RemoveBG Error]:", error?.message || error);
      await ctx.react("❌");
      const errMsg = error.response?.data?.message || error.response?.data?.error || error.message;
      ctx.fail(`RemoveBG Error: ${errMsg}`);
    }
  }
};
