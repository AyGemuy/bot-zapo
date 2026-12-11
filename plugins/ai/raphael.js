// @generated wudysoft-api — /api/ai/raphael (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/raphael",
  name: "raphael",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Raphael"
};

export default {
  name: "raphael",
  aliases: [],
  description: "Raphael (API ai)",
  example: "raphael <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
