import axios from "axios";

import { formatNumber } from "@/helper/utils/util.js";

async function sendSmartAlbum(sock, jid, items = [], options = {}) {
  if (!Array.isArray(items) || items.length === 0) return null;
  const { caption = "", quoted, albumDelay = 1500 } = options;
  const formattedList = items.map((item, idx) => {
    const itemCaption = idx === 0 ? caption : item.caption || "";
    const mediaTarget =
      typeof item.url === "string"
        ? {
            url: item.url
          }
        : item.url || item.data;
    if (item.type === "video") {
      return {
        video: mediaTarget,
        caption: itemCaption
      };
    }
    return {
      image: mediaTarget,
      caption: itemCaption
    };
  });
  if (typeof sock?.sendAlbumMessage === "function") {
    try {
      return await sock.sendAlbumMessage(jid, formattedList, { quoted, ...options });
    } catch {}
  }
  try {
    return await sock.sendMessage(
      jid,
      {
        albumMessage: formattedList
      },
      {
        albumDelay,
        quoted
      }
    );
  } catch {}
  for (let i = 0; i < formattedList.length; i++) {
    const msgPayload = formattedList[i];
    await sock.sendMessage(jid, msgPayload, {
      quoted: i === 0 ? quoted : undefined
    });
    if (i < formattedList.length - 1) {
      await new Promise(r => setTimeout(r, 600));
    }
  }
}
export default {
  name: "tiktok",
  aliases: ["tt", "ttdl", "tiktokdl"],
  description: "Download video atau foto slide TikTok tanpa watermark",
  category: "Downloader",
  async execute({ sock, ctx, msg, app }) {
    const url = (ctx.args[0] || ctx.query || "").trim();
    const prefix = ctx.prefix || ".";
    if (!url) {
      return ctx.reply(`–  *T I K T O K*

Silakan masukkan tautan video atau foto slide TikTok yang ingin diunduh.

┌  ◦  *Format* : ${prefix}tt <link>
└  ◦  *Example* : ${prefix}tt https://vt.tiktok.com/ZSqhXE9n4/`);
    }
    if (!/(tiktok\.com|vt\.tiktok\.com)/i.test(url)) {
      return ctx.fail("Tautan TikTok tidak valid. Pastikan link diawali dengan tiktok.com");
    }
    const targetChat = ctx.id || ctx.chat;
    try {
      await ctx.react("⏳");
      const res = await axios.get(`${app.config?.api?.wudysoft}/api/download/tiktok/v21`, {
        params: {
          url
        },
        timeout: 3e4
      });
      const data = res.data?.data;
      if (!data) {
        await ctx.react("❌");
        return ctx.fail("Gagal memuat data TikTok dari server atau link bersifat privat.");
      }
      const note = String(data.title || "").trim().slice(0, 150);
      const fullCaption = `*${data.author?.nickname || "TikTok"}*${note ? `\n${note}` : ""}\n${formatNumber(data.play_count)} views • ${formatNumber(data.digg_count)} likes`;
      if (data.images && Array.isArray(data.images) && data.images.length > 0) {
        const medias = data.images.map(imgUrl => ({
          type: "image",
          url: imgUrl
        }));
        if (medias.length === 1) {
          await ctx.send.to(
            targetChat,
            {
              image: {
                url: medias[0].url
              },
              caption: fullCaption
            },
            {
              quoted: msg
            }
          );
        } else {
          await sendSmartAlbum(sock, targetChat, medias, {
            caption: fullCaption,
            quoted: msg,
            albumDelay: 1500
          });
        }
      } else {
        const videoUrl = data.hdplay || data.play || data.wmplay;
        if (!videoUrl) {
          await ctx.react("❌");
          return ctx.fail("Tautan video tanpa watermark tidak ditemukan.");
        }
        await ctx.send.to(
          targetChat,
          {
            video: {
              url: videoUrl
            },
            caption: fullCaption
          },
          {
            quoted: msg
          }
        );
      }
      const audioUrl = data.music || data.music_info?.play;
      if (audioUrl && ctx.args.some(a => /^(audio|mp3)$/i.test(a))) {
        try {
          await ctx.send.to(
            targetChat,
            {
              audio: {
                url: audioUrl
              },
              mimetype: "audio/mpeg",
              fileName: `${data.music_info?.title || "tiktok"}.mp3`
            },
            {
              quoted: msg
            }
          );
        } catch {}
      }
      await ctx.react("✅");
    } catch (e) {
      console.error("[TIKTOK DOWNLOADER ERROR]:", e);
      await ctx.react("❌");
      ctx.fail(`Terjadi kesalahan: ${e.message}`);
    }
  }
};
