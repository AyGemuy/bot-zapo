// @generated wudysoft-api — /api/ai/chatbot-x
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/chatbot-x","name":"chatbot-x","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Chatbot X","kind":"data","resp":["status","result","token","chunks"]};

export default {
  name: "chatbot-x",
  aliases: ["chatbotx"],
  description: "Chatbot X (API ai)",
  example: "chatbot-x <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
