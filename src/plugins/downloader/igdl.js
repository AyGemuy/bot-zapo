import axios from "axios";
export default {
  name: "igdl",
  aliases: ["ig", "instagram", "instagramdownloader"],
  description: "Download media Instagram dengan detail & CTA",
  category: "Downloader",
  async execute({ sock, ctx, msg, app }) {
    const url = (ctx.args[0] || ctx.query || "").trim();
    const prefix = ctx.prefix || ".";
    if (!url) {
      return ctx.reply(`–  *I N S T A G R A M*

Silakan masukkan tautan postingan, reels, atau carousel Instagram yang valid.

┌  ◦  *Format* : ${prefix}ig <link>
└  ◦  *Example* : ${prefix}ig https://www.instagram.com/reel/Dc8Hd2RSl07/`);
    }
    try {
      await ctx.react("⏳");
      const res = await axios.post(`${app.config?.api?.wudysoft}/api/download/instagram/v38`, {
        url
      });
      const post = res.data?.if_not_gated_logged_out;
      if (!post) {
        await ctx.react("❌");
        return ctx.fail("Media tidak ditemukan atau akun bersifat privat.");
      }
      const items = (post.carousel_media?.length ? post.carousel_media : [post])
        .map(media => ({
          video_url: media.video_versions?.[0]?.url ?? null,
          image_url: media.image_versions2?.candidates?.[0]?.url ?? null
        }))
        .filter(media => media.video_url || media.image_url);
      if (!items.length) {
        await ctx.react("❌");
        return ctx.fail("Media tidak ditemukan atau akun bersifat privat.");
      }
      const note = String(post.caption?.text || "").trim().split("\n")[0].slice(0, 120);
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const mediaCaption = i === 0 ? note : "";
        if (item.video_url) {
          await ctx.send.to(
            ctx.id,
            {
              video: {
                url: item.video_url
              },
              caption: mediaCaption
            },
            {
              quoted: msg
            }
          );
        } else if (item.image_url) {
          await ctx.send.to(
            ctx.id,
            {
              image: {
                url: item.image_url
              },
              caption: mediaCaption
            },
            {
              quoted: msg
            }
          );
        }
      }
      await ctx.react("✅");
    } catch (e) {
      await ctx.react("❌");
      ctx.fail(`Error: ${e.message}`);
    }
  }
};
