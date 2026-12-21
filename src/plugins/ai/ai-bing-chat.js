// @generated wudysoft-api — /api/ai/bing-chat
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/bing-chat","name":"ai-bing-chat","params":["prompt","style","invoice"],"required":[],"primary":"prompt","image":null,"title":"Bing Chat","kind":"data","resp":["result"]};

export default {
  name: "ai-bing-chat",
  aliases: ["aibingchat"],
  description: "Bing Chat (API ai)",
  example: "ai-bing-chat <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
