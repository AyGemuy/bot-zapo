// @generated wudysoft-api — /api/ai/image/wpw-filter (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/image/wpw-filter","name":"image-wpw-filter","params":["imageUrl"],"required":["imageUrl"],"primary":null,"image":"imageUrl","title":"Image Wpw Filter"};

export default {
  name: "image-wpw-filter",
  aliases: ["imagewpwfilter"],
  description: "Image Wpw Filter (API ai)",
  example: "image-wpw-filter",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
