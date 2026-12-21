// @generated wudysoft-api — /api/ai/ai-chat-pro
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/ai-chat-pro","name":"ai-chat-pro","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Ai Chat Pro","kind":"data","resp":["status","result","chunks","token"]};

export default {
  name: "ai-chat-pro",
  aliases: ["aichatpro"],
  description: "Ai Chat Pro (API ai)",
  example: "ai-chat-pro <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
