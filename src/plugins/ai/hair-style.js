// @generated wudysoft-api — /api/ai/hair-style (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/hair-style",
  name: "hair-style",
  params: ["imageUrl"],
  required: ["imageUrl"],
  primary: null,
  image: "imageUrl",
  title: "Hair Style"
};

export default {
  name: "hair-style",
  aliases: ["hairstyle"],
  description: "Hair Style (API ai)",
  example: "hair-style",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
