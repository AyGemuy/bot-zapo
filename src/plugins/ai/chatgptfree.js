// @generated wudysoft-api — /api/ai/chatgpt-free (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/chatgpt-free","name":"chatgptfree","params":["action","prompt"],"required":["action"],"actions":["chat","models"],"primary":"prompt","image":null,"title":"Chatgpt Free"};

export default {
  name: "chatgptfree",
  aliases: ["chatgpt-free"],
  description: "Chatgpt Free (API ai)",
  example: "chatgptfree <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
