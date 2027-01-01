// @generated wudysoft-api — /api/game/math (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"game/math","name":"game-math","params":["level"],"required":[],"primary":null,"image":null,"title":"Math"};

export default {
  name: "game-math",
  aliases: [],
  description: "Math (API game)",
  example: "game-math",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
