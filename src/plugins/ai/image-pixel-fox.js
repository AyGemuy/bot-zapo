// @generated wudysoft-api — /api/ai/image/pixel-fox (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/image/pixel-fox","name":"image-pixel-fox","params":["image"],"required":["image"],"primary":null,"image":"image","title":"Image Pixel Fox","resp":["token"]};

export default {
  name: "image-pixel-fox",
  aliases: ["imagepixelfox"],
  description: "Image Pixel Fox (API ai)",
  example: "image-pixel-fox",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
