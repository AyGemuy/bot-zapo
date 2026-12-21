// @generated wudysoft-api — /api/ai/chatbot-ai
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/chatbot-ai","name":"chatbot-ai","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Chatbot Ai","kind":"text","resp":["text","token","chatId","history","status"]};

export default {
  name: "chatbot-ai",
  aliases: ["chatbotai"],
  description: "Chatbot Ai (API ai)",
  example: "chatbot-ai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
