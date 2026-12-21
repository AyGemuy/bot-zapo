// @generated wudysoft-api — /api/ai/pixel-chat (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/pixel-chat","name":"pixelchat","params":["action","prompt","id"],"required":["action"],"actions":["search","chat","character"],"primary":"prompt","image":null,"title":"Pixel Chat"};

export default {
  name: "pixelchat",
  aliases: ["pixel-chat"],
  description: "Pixel Chat (API ai)",
  example: "pixelchat <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
