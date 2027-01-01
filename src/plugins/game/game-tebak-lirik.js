// @generated wudysoft-api — /api/game/tebak-lirik (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"game/tebak-lirik","name":"game-tebak-lirik","params":[],"required":[],"method":"get","primary":null,"image":null,"title":"Tebak Lirik"};

export default {
  name: "game-tebak-lirik",
  aliases: ["gametebaklirik"],
  description: "Tebak Lirik (API game)",
  example: "game-tebak-lirik",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
