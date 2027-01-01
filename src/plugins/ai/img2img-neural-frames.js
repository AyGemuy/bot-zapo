// @generated wudysoft-api — /api/ai/img2img/neural-frames (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/img2img/neural-frames","name":"img2img-neural-frames","params":["imageUrl"],"required":["imageUrl"],"primary":null,"image":"imageUrl","title":"Img2img Neural Frames","resp":["generatedImageUrl","uploadResult"]};

export default {
  name: "img2img-neural-frames",
  aliases: ["img2imgneuralframes"],
  description: "Img2img Neural Frames (API ai)",
  example: "img2img-neural-frames",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
