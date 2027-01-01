// Pintasan ke mesin .tebak --heroml: soal punya sesi, jawaban tidak ikut tampil.
import tebak from "./tebakan.js";

export default {
  name: "tebak-hero-ml",
  aliases: ["tebakheroml"],
  description: "Tebak Hero MLBB: jawab dengan membalas (reply) soal",
  example: "tebak-hero-ml",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ sock, ctx, msg }) {
    ctx.query = "--heroml";
    return tebak.execute({ sock, ctx, msg });
  }
};
