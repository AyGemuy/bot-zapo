// @generated wudysoft-api — /api/ai/chatgai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/chatgai","name":"chatgai","params":["action","prompt"],"required":["action"],"actions":["chat","model"],"options":{"action":["chat","model"]},"primary":"prompt","image":null,"title":"Chatgai"};

export default {
  name: "chatgai",
  aliases: [],
  description: "Chatgai (API ai)",
  example: "chatgai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
