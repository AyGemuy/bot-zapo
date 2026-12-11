// @generated wudysoft-api — /api/ai/vo3ai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/vo3ai",
  name: "vo3ai",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Vo3ai"
};

export default {
  name: "vo3ai",
  aliases: [],
  description: "Vo3ai (API ai)",
  example: "vo3ai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
