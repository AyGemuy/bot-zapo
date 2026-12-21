// @generated wudysoft-api — /api/ai/ai-photo-gen (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/ai-photo-gen","name":"aiphotogen","params":["image"],"required":["image"],"primary":null,"image":"image","title":"Ai Photo Gen"};

export default {
  name: "aiphotogen",
  aliases: ["ai-photo-gen"],
  description: "Ai Photo Gen (API ai)",
  example: "aiphotogen",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
