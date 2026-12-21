// @generated wudysoft-api — /api/ai/ai-photo-gen (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/ai-photo-gen","name":"ai-photo-gen","params":["image"],"required":["image"],"primary":null,"image":"image","title":"Ai Photo Gen"};

export default {
  name: "ai-photo-gen",
  aliases: ["aiphotogen"],
  description: "Ai Photo Gen (API ai)",
  example: "ai-photo-gen",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
