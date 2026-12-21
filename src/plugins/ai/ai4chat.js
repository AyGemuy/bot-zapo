// @generated wudysoft-api — /api/ai/ai4chat (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/ai4chat","name":"ai4chat","params":["action","prompt"],"required":["action"],"actions":["chat","image"],"options":{"action":["chat","image"]},"primary":"prompt","image":null,"title":"Ai4chat"};

export default {
  name: "ai4chat",
  aliases: [],
  description: "Ai4chat (API ai)",
  example: "ai4chat <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
