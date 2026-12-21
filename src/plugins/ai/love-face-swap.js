// @generated wudysoft-api — /api/ai/love-face-swap (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/love-face-swap","name":"love-face-swap","params":["action","imageUrl","sourceUrl","targetUrl","maskUrl","prompt"],"required":["action"],"actions":["ghibli","swap","clothes","txt2img"],"options":{"action":["ghibli","swap","clothes","txt2img"]},"primary":"prompt","image":"imageUrl","title":"Love Face Swap"};

export default {
  name: "love-face-swap",
  aliases: ["lovefaceswap"],
  description: "Love Face Swap (API ai)",
  example: "love-face-swap <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
