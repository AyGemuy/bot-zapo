// @generated wudysoft-api — /api/ai/ai-photo-trend (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/ai-photo-trend","name":"ai-photo-trend","params":["action","image"],"required":["action"],"actions":["themes","profile","gallery","generate"],"options":{"action":["themes","profile","gallery","generate"]},"primary":null,"image":"image","title":"Ai Photo Trend"};

export default {
  name: "ai-photo-trend",
  aliases: ["aiphototrend"],
  description: "Ai Photo Trend (API ai)",
  example: "ai-photo-trend",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
