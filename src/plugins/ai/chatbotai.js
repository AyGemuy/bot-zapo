// @generated wudysoft-api — /api/ai/chatbot-ai
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/chatbot-ai","name":"chatbotai","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Chatbot Ai","kind":"text","resp":["text","token","chatId","history","status"]};

export default {
  name: "chatbotai",
  aliases: ["chatbot-ai"],
  description: "Chatbot Ai (API ai)",
  example: "chatbotai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
