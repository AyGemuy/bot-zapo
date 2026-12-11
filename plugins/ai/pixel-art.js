// @generated wudysoft-api — /api/ai/pixel-art (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/pixel-art",
  name: "pixel-art",
  params: ["action"],
  required: ["action"],
  actions: ["img2img", "txt2img", "status"],
  primary: null,
  image: null,
  title: "Pixel Art"
};

export default {
  name: "pixel-art",
  aliases: ["pixelart"],
  description: "Pixel Art (API ai)",
  example: "pixel-art",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
