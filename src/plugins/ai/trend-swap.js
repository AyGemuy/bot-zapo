// @generated wudysoft-api — /api/ai/trend-swap (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/trend-swap","name":"trend-swap","params":["action"],"required":["action"],"actions":["models","chat"],"options":{"action":["models","chat"]},"primary":null,"image":null,"title":"Trend Swap"};

export default {
  name: "trend-swap",
  aliases: ["trendswap"],
  description: "Trend Swap (API ai)",
  example: "trend-swap",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
