// Pintasan ke mesin .tebak --kabupaten: soal punya sesi, jawaban tidak ikut tampil.
import tebak from "./tebakan.js";

export default {
  name: "tebak-kabupaten",
  aliases: ["tebakkabupaten"],
  description: "Tebak Kabupaten: jawab dengan membalas (reply) soal",
  example: "tebak-kabupaten",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ sock, ctx, msg }) {
    ctx.query = "--kabupaten";
    return tebak.execute({ sock, ctx, msg });
  }
};
