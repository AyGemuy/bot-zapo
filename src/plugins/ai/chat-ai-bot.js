// @generated wudysoft-api — /api/ai/chat-ai-bot
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/chat-ai-bot","name":"chat-ai-bot","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Chat Ai Bot","kind":"data","resp":["result"]};

export default {
  name: "chat-ai-bot",
  aliases: ["chataibot"],
  description: "Chat Ai Bot (API ai)",
  example: "chat-ai-bot <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
