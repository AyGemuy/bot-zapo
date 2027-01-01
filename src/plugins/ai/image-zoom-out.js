// @generated wudysoft-api — /api/ai/image/zoom-out (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/image/zoom-out","name":"image-zoom-out","params":["action","imageUrl","task_id"],"required":["action"],"actions":["create","status"],"options":{"action":["create","status"]},"primary":null,"image":"imageUrl","title":"Image Zoom Out"};

export default {
  name: "image-zoom-out",
  aliases: ["imagezoomout"],
  description: "Image Zoom Out (API ai)",
  example: "image-zoom-out",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
