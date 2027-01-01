// @generated wudysoft-api — /api/game/tebak-kata (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"game/tebak-kata","name":"game-tebak-kata","params":[],"required":[],"method":"get","primary":null,"image":null,"title":"Tebak Kata"};

export default {
  name: "game-tebak-kata",
  aliases: ["gametebakkata"],
  description: "Tebak Kata (API game)",
  example: "game-tebak-kata",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
