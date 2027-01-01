// @generated wudysoft-api — /api/ai/img2img/ai-photo (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/img2img/ai-photo","name":"img2img-ai-photo","params":["imageUrl"],"required":["imageUrl"],"primary":null,"image":"imageUrl","title":"Img2img Ai Photo"};

export default {
  name: "img2img-ai-photo",
  aliases: ["img2imgaiphoto"],
  description: "Img2img Ai Photo (API ai)",
  example: "img2img-ai-photo",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
