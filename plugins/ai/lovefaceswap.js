// @generated wudysoft-api — /api/ai/lovefaceswap (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/lovefaceswap",
  name: "lovefaceswap",
  params: ["action"],
  required: ["action"],
  actions: ["ghibli", "swap", "clothes", "txt2img"],
  primary: null,
  image: null,
  title: "Lovefaceswap"
};

export default {
  name: "lovefaceswap",
  aliases: [],
  description: "Lovefaceswap (API ai)",
  example: "lovefaceswap",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
