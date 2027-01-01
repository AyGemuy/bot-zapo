// @generated wudysoft-api — /api/game/tebak-surah (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"game/tebak-surah","name":"game-tebak-surah","params":[],"required":[],"method":"get","primary":null,"image":null,"title":"Tebak Surah"};

export default {
  name: "game-tebak-surah",
  aliases: ["gametebaksurah"],
  description: "Tebak Surah (API game)",
  example: "game-tebak-surah",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
