// @generated wudysoft-api — /api/game/tebak-kimia (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"game/tebak-kimia","name":"game-tebak-kimia","params":[],"required":[],"method":"get","primary":null,"image":null,"title":"Tebak Kimia"};

export default {
  name: "game-tebak-kimia",
  aliases: ["gametebakkimia"],
  description: "Tebak Kimia (API game)",
  example: "game-tebak-kimia",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
