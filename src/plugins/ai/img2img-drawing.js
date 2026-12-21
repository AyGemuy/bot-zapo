// @generated wudysoft-api — /api/ai/img2img/drawing (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/img2img/drawing","name":"img2img-drawing","params":["imageUrl"],"required":["imageUrl"],"primary":null,"image":"imageUrl","title":"Img2img Drawing"};

export default {
  name: "img2img-drawing",
  aliases: ["img2imgdrawing"],
  description: "Img2img Drawing (API ai)",
  example: "img2img-drawing",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
