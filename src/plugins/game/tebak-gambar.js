// Pintasan ke mesin .tebak --gambar: soal punya sesi, jawaban tidak ikut tampil.
import tebak from "./tebakan.js";

export default {
  name: "tebak-gambar",
  aliases: ["tebakgambar"],
  description: "Tebak Gambar: jawab dengan membalas (reply) soal",
  example: "tebak-gambar",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ sock, ctx, msg }) {
    ctx.query = "--gambar";
    return tebak.execute({ sock, ctx, msg });
  }
};
