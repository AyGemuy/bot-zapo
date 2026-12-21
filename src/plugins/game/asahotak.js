// @generated wudysoft-api — /api/game/asah-otak (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"game/asah-otak","name":"asahotak","params":[],"required":[],"method":"get","primary":null,"image":null,"title":"Asah Otak"};

export default {
  name: "asahotak",
  aliases: ["asah-otak"],
  description: "Asah Otak (API game)",
  example: "asahotak",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
