import { lazyRequire } from "@/helper/utils/util.js";

const yts = lazyRequire("yt-search");
export default {
  name: "ytsearch",
  aliases: ["yts", "play"],
  description: "Mencari video YouTube dengan tampilan Interactive List CTA & Download",
  category: "Search",
  limit: true,
  example: "yts alan walker faded",
  async execute({ sock, ctx, msg, app }) {
    const prefix = ctx.prefix || ".";
    const botName = app.config?.name || "bot-zapo";
    const footer = app.config.footer || app.config?.footer || `_${botName}_`;
    try {
      const query = (ctx.query ?? ctx.text ?? "").trim();
      if (!query) {
        const helpText =
          `– *Y O U T U B E*\n\n` +
          `┌ ◦ *Usage* : ${prefix}yts <query>\n` +
          `└ ◦ *Example* : ${prefix}yts Alan Walker Faded\n\n` +
          `${footer}`;
        return ctx.reply(helpText);
      }
      await ctx.react("⏳");
      const searchResult = await yts(query);
      const videos = (searchResult.videos || []).slice(0, 10);
      if (!videos.length) {
        await ctx.react("❌");
        return ctx.reply(
          `– *E R R O R*\n\n` +
            `┌ ◦ *Status* : Video tidak ditemukan\n` +
            `└ ◦ *Query* : "${query}"\n\n` +
            `${footer}`
        );
      }
      const topVideo = videos[0];
      const downloadRows = [{ title: "Voice Note", id: `${prefix}ytmp3 voice ${topVideo.url}`, description: "Kirim sebagai pesan suara" }];
      const otherVideoRows = videos.slice(1).map((v, i) => ({
        title: `${i + 2}. ${v.title}`.slice(0, 24),
        id: `${prefix}yts ${v.url}`,
        description:
          `⏱️ ${v.timestamp || "-"} | 👤 ${v.author?.name || "Channel"} | 👁️ ${(v.views || 0).toLocaleString("id-ID")} views`.slice(
            0,
            60
          )
      }));
      const listSections = [
        {
          title: "Format lain",
          rows: downloadRows
        }
      ];
      if (otherVideoRows.length > 0) {
        listSections.push({
          title: `Hasil lain (${otherVideoRows.length})`,
          rows: otherVideoRows
        });
      }
      const views = new Intl.NumberFormat("id-ID", { notation: "compact" }).format(topVideo.views || 0);
      const bodyText = `–  *Y O U T U B E*\n\n*${topVideo.title}*\n${topVideo.author?.name || "-"} • ${topVideo.timestamp || "-"} • ${views} views`;
      const button = (name, params) => ({ name, buttonParamsJson: JSON.stringify(params) });
      // tiga tombol saja: audio, video, daftar (voice note + hasil lain)
      const buttons = [
        button("", {}),
        button("quick_reply", { display_text: "Audio", id: `${prefix}ytmp3 ${topVideo.url}` }),
        button("quick_reply", { display_text: "Video", id: `${prefix}ytmp4 ${topVideo.url}` }),
        button("single_select", { title: "Lainnya", sections: listSections })
      ];
      if (typeof ctx.send.cta === "function") {
        await ctx.send.cta(bodyText, `${botName} • YouTube Search`, buttons, {
          media: topVideo.thumbnail,
          rawButtons: true,
          quoted: msg
        });
      } else {
        await ctx.send.to(
          ctx.id,
          {
            image: {
              url: topVideo.thumbnail
            },
            caption: bodyText
          },
          {
            quoted: msg
          }
        );
      }
      await ctx.react("✅");
    } catch (error) {
      console.error("[YouTube Search Error]:", error);
      await ctx.react("❌");
      ctx.reply(
        `– *E R R O R*\n\n` +
          `┌ ◦ *Info* : ${error.message}\n` +
          `└ ◦ *Command* : ${ctx.command || "ytsearch"}\n\n` +
          `${footer}`
      );
    }
  }
};
