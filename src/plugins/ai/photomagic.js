// @generated wudysoft-api — /api/ai/photomagic (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/photomagic",
  name: "photomagic",
  params: ["action"],
  required: ["action"],
  actions: ["img2vid", "enhance", "bgremove", "faceswap"],
  primary: null,
  image: null,
  title: "Photomagic"
};

export default {
  name: "photomagic",
  aliases: [],
  description: "Photomagic (API ai)",
  example: "photomagic",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
