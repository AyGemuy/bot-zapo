// @generated wudysoft-api — /api/ai/mistral-ai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/mistral-ai",
  name: "mistral-ai",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Mistral Ai"
};

export default {
  name: "mistral-ai",
  aliases: ["mistralai"],
  description: "Mistral Ai (API ai)",
  example: "mistral-ai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
