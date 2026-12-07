import axios from "axios";
export default {
  name: "loli",
  aliases: ["randomloli"],
  description: "Mengirim gambar loli random",
  category: "Fun",
  async execute({ sock, ctx, msg }) {
    try {
      const res = await axios.get("https://api.nekolabs.web.id/random/loli", {
        responseType: "arraybuffer"
      });
      await ctx.send.to(
        ctx.id,
        {
          image: Buffer.from(res.data),
          caption: "┏━━━〔 RANDOM LOLI 〕━━━┓\n┃            🎀            ┃\n┗━━━━━━━━━━━━━━━━━━━━┛"
        },
        {
          quoted: msg
        }
      );
    } catch (error) {
      ctx.fail(`Gagal mengambil gambar loli: ${error.message}`);
    }
  }
};
