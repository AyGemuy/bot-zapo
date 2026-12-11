// @generated wudysoft-api — /api/ai/siliconflow (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/siliconflow",
  name: "siliconflow",
  params: ["action"],
  required: ["action"],
  actions: ["models", "chat", "image", "video", "audio"],
  primary: null,
  image: null,
  title: "Siliconflow"
};

export default {
  name: "siliconflow",
  aliases: [],
  description: "Siliconflow (API ai)",
  example: "siliconflow",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
