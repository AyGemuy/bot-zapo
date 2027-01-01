// Pintasan ke mesin .tebak --genshin: soal punya sesi, jawaban tidak ikut tampil.
import tebak from "./tebakan.js";

export default {
  name: "tebak-hero-genshin",
  aliases: ["tebakherogenshin"],
  description: "Tebak Genshin: jawab dengan membalas (reply) soal",
  example: "tebak-hero-genshin",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ sock, ctx, msg }) {
    ctx.query = "--genshin";
    return tebak.execute({ sock, ctx, msg });
  }
};
