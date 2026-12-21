// @generated wudysoft-api — /api/ai/smart-chatbot
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/smart-chatbot","name":"smart-chatbot","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Smart Chatbot","kind":"data","resp":["result"]};

export default {
  name: "smart-chatbot",
  aliases: ["smartchatbot"],
  description: "Smart Chatbot (API ai)",
  example: "smart-chatbot <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
