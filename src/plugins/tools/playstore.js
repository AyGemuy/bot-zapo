// @generated wudysoft-api — /api/apps/play-store (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"apps/play-store","name":"playstore","params":["action","query","url"],"required":[],"actions":["search"],"primary":"query","image":null,"title":"Play Store"};

export default {
  name: "playstore",
  aliases: ["play-store"],
  description: "Play Store (API apps)",
  example: "playstore <query>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
