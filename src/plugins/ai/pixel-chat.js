// @generated wudysoft-api — /api/ai/pixel-chat (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/pixel-chat","name":"pixel-chat","params":["action","prompt","id"],"required":["action"],"actions":["search","chat","character"],"options":{"action":["search","chat","character"]},"primary":"prompt","image":null,"title":"Pixel Chat"};

export default {
  name: "pixel-chat",
  aliases: ["pixelchat"],
  description: "Pixel Chat (API ai)",
  example: "pixel-chat <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
