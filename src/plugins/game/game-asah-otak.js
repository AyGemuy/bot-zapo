// @generated wudysoft-api — /api/game/asah-otak (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"game/asah-otak","name":"game-asah-otak","params":[],"required":[],"method":"get","primary":null,"image":null,"title":"Asah Otak"};

export default {
  name: "game-asah-otak",
  aliases: ["gameasahotak"],
  description: "Asah Otak (API game)",
  example: "game-asah-otak",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
