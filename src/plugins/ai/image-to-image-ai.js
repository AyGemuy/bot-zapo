// @generated wudysoft-api — /api/ai/image-to-image-ai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/image-to-image-ai","name":"image-to-image-ai","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Image To Image Ai"};

export default {
  name: "image-to-image-ai",
  aliases: [],
  description: "Image To Image Ai (API ai)",
  example: "image-to-image-ai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
