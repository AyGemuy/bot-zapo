// @generated wudysoft-api — /api/ai/qwen (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/qwen",
  name: "qwen",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Qwen"
};

export default {
  name: "qwen",
  aliases: [],
  description: "Qwen (API ai)",
  example: "qwen <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
