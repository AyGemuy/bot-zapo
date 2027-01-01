// Pintasan ke mesin .tebak --logo: soal punya sesi, jawaban tidak ikut tampil.
import tebak from "./tebakan.js";

export default {
  name: "tebak-logo",
  aliases: ["tebaklogo"],
  description: "Tebak Logo: jawab dengan membalas (reply) soal",
  example: "tebak-logo",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ sock, ctx, msg }) {
    ctx.query = "--logo";
    return tebak.execute({ sock, ctx, msg });
  }
};
