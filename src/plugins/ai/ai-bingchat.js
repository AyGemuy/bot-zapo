// @generated wudysoft-api — /api/ai/bing-chat
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/bing-chat","name":"ai-bingchat","params":["prompt","style","invoice"],"required":[],"primary":"prompt","image":null,"title":"Bing Chat","kind":"data","resp":["result"]};

export default {
  name: "ai-bingchat",
  aliases: ["aibingchat","bing-chat"],
  description: "Bing Chat (API ai)",
  example: "ai-bingchat <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
