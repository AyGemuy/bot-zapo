// @generated wudysoft-api — /api/ai/multi-chat-ai
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/multi-chat-ai","name":"multi-chat-ai","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Multi Chat Ai","kind":"data","resp":["think","result"]};

export default {
  name: "multi-chat-ai",
  aliases: ["multichatai"],
  description: "Multi Chat Ai (API ai)",
  example: "multi-chat-ai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
