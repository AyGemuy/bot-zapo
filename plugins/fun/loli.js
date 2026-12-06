import axios from "axios";
export default {
  name: "loli",
  aliases: ["randomloli"],
  description: "Mengirim gambar loli random",
  category: "Fun",
  async run({ sock, ctx, msg }) {
    try {
      const res = await axios.get("https://api.nekolabs.web.id/random/loli", {
        responseType: "arraybuffer"
      });
      await sock.sendMessage(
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
      ctx.reply(`❌ Gagal mengambil gambar loli: ${error.message}`);
    }
  }
};
