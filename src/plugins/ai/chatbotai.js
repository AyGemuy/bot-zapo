// @generated wudysoft-api — /api/ai/chatbotai
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/chatbotai",
  name: "chatbotai",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Chatbotai",
  kind: "text",
  resp: ["text", "token", "chatId", "history", "status"]
};

export default {
  name: "chatbotai",
  aliases: [],
  description: "Chatbotai (API ai)",
  example: "chatbotai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
