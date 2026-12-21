// @generated wudysoft-api — /api/apps/play-store (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"apps/play-store","name":"play-store","params":["action","query","url"],"required":[],"actions":["search"],"options":{"action":["search"]},"primary":"query","image":null,"title":"Play Store"};

export default {
  name: "play-store",
  aliases: ["playstore"],
  description: "Play Store (API apps)",
  example: "play-store <query>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
