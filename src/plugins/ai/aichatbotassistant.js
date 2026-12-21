// @generated wudysoft-api — /api/ai/ai-chatbot-assistant
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/ai-chatbot-assistant","name":"aichatbotassistant","params":[],"required":[],"primary":null,"image":null,"title":"Ai Chatbot Assistant","kind":"data","resp":["status","error","result"]};

export default {
  name: "aichatbotassistant",
  aliases: ["ai-chatbot-assistant"],
  description: "Ai Chatbot Assistant (API ai)",
  example: "aichatbotassistant",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
