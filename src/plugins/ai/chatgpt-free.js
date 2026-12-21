// @generated wudysoft-api — /api/ai/chatgpt-free (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/chatgpt-free","name":"chatgpt-free","params":["action","prompt"],"required":["action"],"actions":["chat","models"],"options":{"action":["chat","models"]},"primary":"prompt","image":null,"title":"Chatgpt Free"};

export default {
  name: "chatgpt-free",
  aliases: ["chatgptfree"],
  description: "Chatgpt Free (API ai)",
  example: "chatgpt-free <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
