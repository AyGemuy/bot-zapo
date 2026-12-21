// @generated wudysoft-api — /api/ai/crush-chat (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/crush-chat","name":"crush-chat","params":["action","query","prompt"],"required":["action"],"actions":["search","chat","image"],"options":{"action":["search","chat","image"]},"primary":"prompt","image":null,"title":"Crush Chat"};

export default {
  name: "crush-chat",
  aliases: ["crushchat"],
  description: "Crush Chat (API ai)",
  example: "crush-chat <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
