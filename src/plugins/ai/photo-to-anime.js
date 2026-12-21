// @generated wudysoft-api — /api/ai/photo-to-anime (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/photo-to-anime","name":"photo-to-anime","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Photo To Anime"};

export default {
  name: "photo-to-anime",
  aliases: ["phototoanime"],
  description: "Photo To Anime (API ai)",
  example: "photo-to-anime <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
