// @generated wudysoft-api — /api/ai/chatbot-android
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/chatbot-android","name":"chatbot-android","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Chatbot Android","kind":"data","resp":["result","history"]};

export default {
  name: "chatbot-android",
  aliases: ["chatbotandroid"],
  description: "Chatbot Android (API ai)",
  example: "chatbot-android <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
