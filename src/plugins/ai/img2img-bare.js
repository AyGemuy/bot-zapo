// @generated wudysoft-api — /api/ai/img2img/bare (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/img2img/bare","name":"img2img-bare","params":["imageUrl"],"required":["imageUrl"],"primary":null,"image":"imageUrl","title":"Img2img Bare"};

export default {
  name: "img2img-bare",
  aliases: ["img2imgbare"],
  description: "Img2img Bare (API ai)",
  example: "img2img-bare",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
