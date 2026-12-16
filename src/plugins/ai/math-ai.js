// @generated wudysoft-api — /api/ai/math-ai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/math-ai",
  name: "math-ai",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Math Ai"
};

export default {
  name: "math-ai",
  aliases: ["mathai"],
  description: "Math Ai (API ai)",
  example: "math-ai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
