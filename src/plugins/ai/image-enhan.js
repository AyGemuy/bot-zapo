// @generated wudysoft-api — /api/ai/image-enhan (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/image-enhan","name":"image-enhan","params":["action","prompt","imageUrl"],"required":["action"],"actions":["txt2img","img2img"],"options":{"action":["txt2img","img2img"]},"primary":"prompt","image":"imageUrl","title":"Image Enhan"};

export default {
  name: "image-enhan",
  aliases: ["imageenhan"],
  description: "Image Enhan (API ai)",
  example: "image-enhan <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
