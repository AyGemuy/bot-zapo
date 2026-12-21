// @generated wudysoft-api — /api/ai/fantora-ai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/fantora-ai","name":"fantoraai","params":["action","prompt","imageUrl","sourceImage","targetImage"],"required":["action"],"actions":["tryon","txt2img","img2img","imgedit","txt2logo","txt2poster","img2poster","faceswap","img2vid"],"primary":"prompt","image":"imageUrl","title":"Fantora Ai"};

export default {
  name: "fantoraai",
  aliases: ["fantora-ai"],
  description: "Fantora Ai (API ai)",
  example: "fantoraai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
