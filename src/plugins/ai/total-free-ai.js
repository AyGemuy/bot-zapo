// @generated wudysoft-api — /api/ai/total-free-ai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/total-free-ai","name":"total-free-ai","params":["action","prompt","faceUrl","targetUrl","imageUrl"],"required":["action"],"actions":["txt2img","chat","swap","img2stic"],"options":{"action":["txt2img","chat","swap","img2stic"]},"primary":"prompt","image":"imageUrl","title":"Total Free Ai"};

export default {
  name: "total-free-ai",
  aliases: ["totalfreeai"],
  description: "Total Free Ai (API ai)",
  example: "total-free-ai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
