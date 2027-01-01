// Pintasan ke mesin .tebak --hewan: soal punya sesi, jawaban tidak ikut tampil.
import tebak from "./tebakan.js";

export default {
  name: "tebak-hewan",
  aliases: ["tebakhewan"],
  description: "Tebak Hewan: jawab dengan membalas (reply) soal",
  example: "tebak-hewan",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ sock, ctx, msg }) {
    ctx.query = "--hewan";
    return tebak.execute({ sock, ctx, msg });
  }
};
