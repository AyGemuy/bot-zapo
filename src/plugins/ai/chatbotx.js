// @generated wudysoft-api — /api/ai/chatbot-x
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/chatbot-x","name":"chatbotx","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Chatbot X","kind":"data","resp":["status","result","token","chunks"]};

export default {
  name: "chatbotx",
  aliases: ["chatbot-x"],
  description: "Chatbot X (API ai)",
  example: "chatbotx <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
