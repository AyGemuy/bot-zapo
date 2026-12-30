// @generated wudysoft-api — /api/ai/ai-chatbot-assistant
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/ai-chatbot-assistant","name":"ai-chatbot-assistant","params":["prompt","mode"],"required":["prompt"],"primary":"prompt","image":null,"title":"Ai Chatbot Assistant","kind":"data","resp":["status","error","result"],"defaults":{"mode":"chat"}};

export default {
  name: "ai-chatbot-assistant",
  aliases: ["aichatbotassistant"],
  description: "Ai Chatbot Assistant (API ai)",
  example: "ai-chatbot-assistant",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
