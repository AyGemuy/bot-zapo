// @generated wudysoft-api — /api/ai/chatbotandroid
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/chatbotandroid",
  name: "chatbotandroid",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Chatbotandroid",
  kind: "data",
  resp: ["result", "history"]
};

export default {
  name: "chatbotandroid",
  aliases: [],
  description: "Chatbotandroid (API ai)",
  example: "chatbotandroid <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
