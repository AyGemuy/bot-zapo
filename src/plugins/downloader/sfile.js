import axios from "axios";
export default {
  name: "sfiledl",
  aliases: ["sfile", "sfilemobi", "sfiled"],
  description: "Download file dari Sfile.co / Sfile.mobi dengan detail & CTA",
  category: "Downloader",
  async execute({ sock, ctx, msg, app }) {
    const url = (ctx.args[0] || ctx.query || "").trim();
    const prefix = ctx.prefix || ".";
    if (!url) {
      return ctx.reply(`–  *S F I L E*

Silakan masukkan tautan berkas Sfile yang valid.

┌  ◦  *Format* : ${prefix}sfile <link>
└  ◦  *Example* : ${prefix}sfile https://sfile.co/mG4XRoq3WLn`);
    }
    try {
      if (typeof ctx.react === "function") await ctx.react("⏳");
      const res = await axios.post(`${app.config?.api?.wudysoft}/api/download/sfile/v1`, {
        url
      });
      const data = res.data;
      const downloadUrl = data.result || data.direct || data.cdnDirect;
      if (!downloadUrl) {
        if (typeof ctx.react === "function") await ctx.react("❌");
        return ctx.fail("Gagal mendapatkan tautan unduhan atau berkas tidak ditemukan.");
      }
      const docCaption = `*${data.name || "File"}*\n${data.size || "-"}`;
      await ctx.send.to(
        ctx.id,
        {
          document: {
            url: downloadUrl
          },
          fileName: data.name || "download_file",
          mimetype: data.mime || "application/octet-stream",
          caption: docCaption
        },
        {
          quoted: msg
        }
      );
      if (typeof ctx.react === "function") await ctx.react("✅");
    } catch (e) {
      if (typeof ctx.react === "function") await ctx.react("❌");
      ctx.fail(`Sfile Download Error: ${e.message}`);
    }
  }
};
