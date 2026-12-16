// @generated wudysoft-api — /api/ai/romantic (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/romantic",
  name: "romantic",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Romantic"
};

export default {
  name: "romantic",
  aliases: [],
  description: "Romantic (API ai)",
  example: "romantic <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
