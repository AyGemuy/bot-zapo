// @generated wudysoft-api — /api/ai/oh-my-images (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/oh-my-images","name":"oh-my-images","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Oh My Images"};

export default {
  name: "oh-my-images",
  aliases: ["ohmyimages"],
  description: "Oh My Images (API ai)",
  example: "oh-my-images <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
