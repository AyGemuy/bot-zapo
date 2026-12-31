import { getYoutube, firstAlive } from "@/api/youtube.js";
const VALID_FMT = ["mp4", "mp3", "m4a", "webm"];
const VALID_VID_Q = ["1080", "720", "480", "360", "240", "144"];
export default {
  name: "ytdl",
  aliases: ["yt", "youtube", "savetube", "stube", "savetubedl", "st"],
  description: "Download YouTube dengan format & kualitas spesifik via CTA",
  category: "Downloader",
  async execute({ sock, ctx, msg, app }) {
    const rawArgs = ctx.args || [];
    const url = rawArgs.find(arg => /https?:\/\/(www\.|m\.|music\.)?(youtube\.com|youtu\.be)\//i.test(arg))
      || /https?:\/\/(www\.|m\.|music\.)?(youtube\.com|youtu\.be)\/\S+/i.exec(ctx.quoted?.text || "")?.[0] || "";
    const prefix = ctx.prefix || ".";
    const botName = app.config?.name || "bot-zapo";
    const botFooter = app.config?.footer || `${botName} • YouTube Downloader`;
    if (!url) {
      return ctx.reply(`–  *Y O U T U B E*

Silakan masukkan tautan video YouTube yang valid.

┌  ◦  *Format* : ${prefix}ytdl <link> [mp3/mp4] [resolusi]
│  ◦  *Example Video* : ${prefix}ytmp4 https://youtu.be/xxx 720
└  ◦  *Example Audio* : ${prefix}ytmp3 https://youtu.be/xxx`);
    }
    const remainingArgs = rawArgs
      .filter(arg => arg !== url)
      .map(a => a.toLowerCase().replace(/p$/i, ""));
    let reqFormat = ctx.command === "ytmp3" ? "mp3" : ctx.command === "ytmp4" ? "mp4" : null;
    let reqQuality = null;
    for (const arg of remainingArgs) {
      if (VALID_FMT.includes(arg)) reqFormat = arg;
      else if (VALID_VID_Q.includes(arg)) reqQuality = arg;
    }
    try {
      await ctx.react("⏳");
      const data = await getYoutube(url);
      if (reqFormat || reqQuality) {
        const isAudio = reqFormat === "mp3" || reqFormat === "m4a";
        if (isAudio) {
          const audio = await firstAlive(data.audios);
          await ctx.send.to(ctx.id, { audio: { url: audio.url }, mimetype: "audio/mpeg", fileName: `${data.title}.mp3` }, { quoted: msg });
        } else {
          const video = await firstAlive(data.videos, Number(reqQuality) || 0);
          const caption = `–  *Y O U T U B E*

┌  ◦  *Title* : ${data.title}
└  ◦  *Quality* : ${video.q ? `${video.q}p` : "Default"}`;
          await ctx.send.to(ctx.id, { video: { url: video.url }, caption }, { quoted: msg });
        }
        await ctx.react("✅");
        return;
      }
      const qualities = [...new Set(data.videos.map(v => v.q).filter(Boolean))].sort((a, b) => b - a).slice(0, 6);
      const videoRows = qualities.map(q => ({ title: `[ Video ${q}p ]`, id: `${prefix}ytdl ${url} mp4 ${q}`, description: "MP4" }));
      const audioRows = data.audios.length ? [{ title: "[ Audio MP3 ]", id: `${prefix}ytdl ${url} mp3`, description: "Format audio MP3" }] : [];
      const sections = [
        videoRows.length && { title: "Video", rows: videoRows },
        audioRows.length && { title: "Audio", rows: audioRows }
      ].filter(Boolean);
      const bodyText = `–  *Y O U T U B E*

*${data.title}*
Durasi ${data.duration}`;
      await ctx.send.cta(bodyText, botFooter, [{ name: "single_select", buttonParamsJson: JSON.stringify({ title: "Pilih format", sections }) }], {
        media: data.thumbnail,
        quoted: msg
      });
      await ctx.react("✅");
    } catch (e) {
      console.error("[YTDL ERROR]:", e.message);
      await ctx.react("❌");
      ctx.fail(`Gagal: ${e.message}`);
    }
  }
};
