import axios from "axios";
export default {
  name: "twitterdl",
  aliases: ["twitter", "twtdl", "twdl", "x", "xdl"],
  description: "Download video atau foto dari Twitter / X dengan detail & CTA",
  category: "Downloader",
  async execute({ sock, ctx, msg, app }) {
    const rawArgs = ctx.args || [];
    const url = rawArgs.find(arg => /https?:\/\/(www\.)?(twitter\.com|x\.com)/i.test(arg)) || "";
    const prefix = ctx.prefix || ".";
    if (!url) {
      return ctx.reply(`–  *T W I T T E R*

Silakan masukkan tautan status atau video Twitter / X yang valid.

┌  ◦  *Format* : ${prefix}twitter <link>
└  ◦  *Example* : ${prefix}twitter https://x.com/sssirxn/status/2096752371321721287`);
    }
    try {
      if (typeof ctx.react === "function") await ctx.react("⏳");
      const res = await axios.post(`${app.config?.api?.wudysoft}/api/download/twitter/v6`, {
        url
      });
      const json = res.data;
      if (!json || json.code !== 200 || !json.tweet) {
        if (typeof ctx.react === "function") await ctx.react("❌");
        return ctx.fail("Gagal mengunduh media atau tweet tidak ditemukan.");
      }
      const tweet = json.tweet;
      const author = tweet.author || {};
      const videos = tweet.media?.videos || [];
      const photos = tweet.media?.photos || [];
      let topVideoUrl = null;
      if (videos.length > 0) topVideoUrl = [...(videos[0].video_urls || [])].sort((a, b) => (b.bitrate || 0) - (a.bitrate || 0))[0]?.url;
      const note = String(tweet.text || "").trim().slice(0, 200);
      const mediaCaption = `@${author.screen_name || "Twitter"}${note ? `\n${note}` : ""}`;
      if (!topVideoUrl && !photos.length) {
        if (typeof ctx.react === "function") await ctx.react("✅");
        return ctx.reply(mediaCaption);
      }
      if (topVideoUrl) {
        await ctx.send.to(
          ctx.id,
          {
            video: {
              url: topVideoUrl
            },
            caption: mediaCaption
          },
          {
            quoted: msg
          }
        );
      }
      if (photos.length > 0) {
        for (const photo of photos) {
          const photoUrl = photo.url || photo;
          await ctx.send.to(
            ctx.id,
            {
              image: {
                url: photoUrl
              },
              caption: mediaCaption
            },
            {
              quoted: msg
            }
          );
        }
      }
      if (typeof ctx.react === "function") await ctx.react("✅");
    } catch (e) {
      if (typeof ctx.react === "function") await ctx.react("❌");
      ctx.fail(`Twitter Download Error: ${e.message}`);
    }
  }
};
