// @generated wudysoft-api — /api/ai/chatbot-android
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/chatbot-android","name":"chatbotandroid","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Chatbot Android","kind":"data","resp":["result","history"]};

export default {
  name: "chatbotandroid",
  aliases: ["chatbot-android"],
  description: "Chatbot Android (API ai)",
  example: "chatbotandroid <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
