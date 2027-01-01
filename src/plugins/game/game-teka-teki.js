// @generated wudysoft-api — /api/game/teka-teki (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"game/teka-teki","name":"game-teka-teki","params":[],"required":[],"method":"get","primary":null,"image":null,"title":"Teka Teki"};

export default {
  name: "game-teka-teki",
  aliases: ["gametekateki"],
  description: "Teka Teki (API game)",
  example: "game-teka-teki",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
