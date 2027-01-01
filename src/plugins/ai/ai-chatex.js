// @generated wudysoft-api — /api/ai/chatex
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/chatex","name":"ai-chatex","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Chatex","kind":"data","resp":["status","result","chunks","state"]};

export default {
  name: "ai-chatex",
  aliases: ["aichatex"],
  description: "Chatex (API ai)",
  example: "ai-chatex <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
