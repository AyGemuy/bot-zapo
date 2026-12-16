// @generated wudysoft-api — /api/ai/mystical (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/mystical",
  name: "mystical",
  params: ["prompt", "model"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Mystical"
};

export default {
  name: "mystical",
  aliases: [],
  description: "Mystical (API ai)",
  example: "mystical <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
