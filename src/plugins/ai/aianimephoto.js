// @generated wudysoft-api — /api/ai/ai-anime-photo (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/ai-anime-photo","name":"aianimephoto","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Ai Anime Photo"};

export default {
  name: "aianimephoto",
  aliases: ["ai-anime-photo"],
  description: "Ai Anime Photo (API ai)",
  example: "aianimephoto <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
