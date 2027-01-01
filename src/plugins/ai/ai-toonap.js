// @generated wudysoft-api — /api/ai/toonap (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/toonap","name":"ai-toonap","params":["action","image"],"required":["action"],"actions":["styles","models","generate"],"options":{"action":["styles","models","generate"]},"primary":null,"image":"image","title":"Toonap"};

export default {
  name: "ai-toonap",
  aliases: ["aitoonap"],
  description: "Toonap (API ai)",
  example: "ai-toonap",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
