// @generated wudysoft-api — /api/ai/ninja-ai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/ninja-ai",
  name: "ninja-ai",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Ninja Ai"
};

export default {
  name: "ninja-ai",
  aliases: ["ninjaai"],
  description: "Ninja Ai (API ai)",
  example: "ninja-ai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
