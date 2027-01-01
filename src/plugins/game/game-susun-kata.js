// @generated wudysoft-api — /api/game/susun-kata (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"game/susun-kata","name":"game-susun-kata","params":[],"required":[],"method":"get","primary":null,"image":null,"title":"Susun Kata"};

export default {
  name: "game-susun-kata",
  aliases: ["gamesusunkata"],
  description: "Susun Kata (API game)",
  example: "game-susun-kata",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
