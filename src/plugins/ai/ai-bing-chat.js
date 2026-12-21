// @generated wudysoft-api — /api/ai/bing/chat (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/bing/chat","name":"ai-bing-chat","versions":[1],"v":{"1":{"params":["prompt"],"required":["prompt"]}},"params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Bing Chat"};

export default {
  name: "ai-bing-chat",
  aliases: [],
  description: "Bing Chat (API ai) · 1 versi",
  example: "ai-bing-chat <prompt> --v 1",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
