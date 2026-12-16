// @generated wudysoft-api — /api/ai/anthropic (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/anthropic",
  name: "anthropic",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Anthropic"
};

export default {
  name: "anthropic",
  aliases: [],
  description: "Anthropic (API ai)",
  example: "anthropic <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
