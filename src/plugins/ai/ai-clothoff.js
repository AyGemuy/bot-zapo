// @generated wudysoft-api — /api/ai/clothoff (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/clothoff","name":"ai-clothoff","params":["image"],"required":["image"],"primary":null,"image":"image","title":"Clothoff"};

export default {
  name: "ai-clothoff",
  aliases: ["aiclothoff"],
  description: "Clothoff (API ai)",
  example: "ai-clothoff",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
