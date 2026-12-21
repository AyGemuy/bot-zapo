// @generated wudysoft-api — /api/ai/ai-anime-photo (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/ai-anime-photo","name":"ai-anime-photo","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Ai Anime Photo"};

export default {
  name: "ai-anime-photo",
  aliases: ["aianimephoto"],
  description: "Ai Anime Photo (API ai)",
  example: "ai-anime-photo <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
