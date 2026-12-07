import axios from "axios";
import { upload } from "@/media/upload.js";
import { parseFlags } from "@/core/flags.js";
const API_URL = `${app.config?.api?.wudysoft}/api/tools/photokit`;
const CONFIG = {
  TIMEOUT: 18e4,
  USER_AGENT:
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
};

export default {
  name: "photokit",
  aliases: ["pkit", "pkai"],
  description: "AI Image Editing & Enhancer menggunakan PhotoKit API",
  category: "AI",
  limit: true,
  example:
    "• Reply/Kirim gambar: photokit cyberpunk style --strength 0.8 --cutout true --seed 12345",
  async execute({ sock, ctx, msg }) {
    try {
      let text = ctx.args?.join(" ")?.trim() || "";
      if (!text && ctx.text) {
        const raw = ctx.text.trim();
        const firstWord = raw.split(/\s+/)[0].toLowerCase();
        if (["photokit", "pkit", "pkai"].some(alias => firstWord.endsWith(alias))) {
          text = raw.slice(firstWord.length).trim();
        }
      }
      const isMedia = ctx.isMedia || ctx.quoted?.isMedia;
      const prefix = ctx.prefix || ".";
      const botName = app.config?.name || "WudysoftBot";
      const botFooter = app.config?.footer || `${botName} • PhotoKit Studio`;
      const { flags, cleanPrompt } = parseFlags(text, {
        alias: {
          strength: ["strength", "str", "s"],
          use_cutout: ["cutout", "use_cutout", "c"],
          seed: ["seed"]
        }
      });
      if (!isMedia || !cleanPrompt) {
        const guideText = `–  *P H O T O K I T  S T U D I O*

Layanan manipulasi & pengubahan visual berbasis AI Photokit.

┌  ◦  *Format* : Kirim/Reply gambar dengan caption:
│     \`${prefix}photokit <prompt> [flags]\`
│
├  ◦  *Contoh* :
│     \`${prefix}photokit change hair color to red --strength 0.8\`
│     \`${prefix}photokit turn into anime style --cutout false\`
│
└  ◦  *Parameter Flags* :
   ├ \`--strength, -s\` : Kekuatan efek (0.1 - 1.0, Default: 1)
   ├ \`--cutout, -c\`   : Ekstraksi latar/objek (true / false, Default: true)
   └ \`--seed\`         : Nilai seed rendering (Angka acak / opsional)`;
        return ctx.reply(guideText, {
          quoted: msg
        });
      }
      await ctx.react("⏳");
      const mediaBuffer = await ctx.download();
      if (!mediaBuffer || !Buffer.isBuffer(mediaBuffer)) {
        await ctx.react("❌");
        return ctx.fail("Gagal mengunduh media dari pesan.");
      }
      const uploadRes = await upload(mediaBuffer);
      if (!uploadRes?.status || !uploadRes?.url) {
        await ctx.react("❌");
        return ctx.fail(`Gagal mengunggah gambar: ${uploadRes?.message || "Server upload error"}`);
      }
      const strength =
        flags.strength !== undefined && !isNaN(flags.strength) ? Number(flags.strength) : 1;
      const useCutout = flags.use_cutout !== undefined ? Boolean(flags.use_cutout) : true;
      const seed = flags.seed !== undefined && !isNaN(flags.seed) ? Number(flags.seed) : null;
      const payload = {
        image: uploadRes.url,
        prompt: cleanPrompt,
        strength: strength,
        use_cutout: useCutout,
        seed: seed,
        timeout: CONFIG.TIMEOUT
      };
      const response = await axios.post(API_URL, payload, {
        headers: {
          "Content-Type": "application/json",
          "User-Agent": CONFIG.USER_AGENT
        },
        responseType: "arraybuffer",
        timeout: CONFIG.TIMEOUT
      });
      const responseBuffer = Buffer.from(response.data);
      if (!responseBuffer || responseBuffer.length === 0) {
        await ctx.react("❌");
        return ctx.fail("Server tidak mengembalikan output visual.");
      }
      const contentType = response.headers["content-type"] || "";
      if (contentType.includes("application/json")) {
        try {
          const jsonErr = JSON.parse(responseBuffer.toString("utf-8"));
          await ctx.react("❌");
          return ctx.fail(
            `Gagal: ${jsonErr.message || jsonErr.error || "Terjadi kesalahan pada sistem PhotoKit."}`
          );
        } catch {}
      }
      const captionText = `–  *P H O T O K I T  S T U D I O*

Proses editing visual berhasil diselesaikan.

┌  ◦  *Strength* : ${strength}
│  ◦  *Use Cutout* : ${useCutout ? "Aktif" : "Nonaktif"}
└  ◦  *Seed* : ${seed !== null ? seed : "Auto"}

–  *P R O M P T*

“${cleanPrompt}”`;
      const buttons = [
        {
          name: "cta_copy",
          buttonParamsJson: JSON.stringify({
            display_text: "📋 Salin Prompt",
            copy_code: cleanPrompt
          })
        }
      ];
      if (typeof ctx.send.cta === "function") {
        await ctx.send.cta(captionText, botFooter, buttons, {
          media: responseBuffer,
          quoted: msg
        });
      } else {
        await ctx.send.to(
          ctx.id,
          {
            image: responseBuffer,
            caption: captionText
          },
          {
            quoted: msg
          }
        );
      }
      await ctx.react("✅");
    } catch (error) {
      console.error("[PhotoKit Error]:", error?.message || error);
      await ctx.react("❌");
      let errorMessage = error.message;
      if (error.response?.data) {
        try {
          const rawErr = Buffer.isBuffer(error.response.data)
            ? error.response.data.toString("utf-8")
            : error.response.data;
          const parsed = typeof rawErr === "string" ? JSON.parse(rawErr) : rawErr;
          errorMessage = parsed.message || parsed.error || errorMessage;
        } catch {}
      }
      ctx.fail(`Terjadi kesalahan pada PhotoKit: ${errorMessage}`);
    }
  }
};
