// @generated wudysoft-api — /api/ai/trend-swap (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/trend-swap","name":"trendswap","params":["action"],"required":["action"],"actions":["models","chat"],"primary":null,"image":null,"title":"Trend Swap"};

export default {
  name: "trendswap",
  aliases: ["trend-swap"],
  description: "Trend Swap (API ai)",
  example: "trendswap",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
