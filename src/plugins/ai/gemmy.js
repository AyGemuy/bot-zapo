// @generated wudysoft-api — /api/ai/gemmy (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/gemmy",
  name: "gemmy",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Gemmy",
  resp: ["status", "error", "mode"]
};

export default {
  name: "gemmy",
  aliases: [],
  description: "Gemmy (API ai)",
  example: "gemmy <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
