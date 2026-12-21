// @generated wudysoft-api — /api/ai/photo-to-anime (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/photo-to-anime","name":"phototoanime","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Photo To Anime"};

export default {
  name: "phototoanime",
  aliases: ["photo-to-anime"],
  description: "Photo To Anime (API ai)",
  example: "phototoanime <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
