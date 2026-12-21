// @generated wudysoft-api — /api/ai/oh-my-images (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/oh-my-images","name":"ohmyimages","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Oh My Images"};

export default {
  name: "ohmyimages",
  aliases: ["oh-my-images"],
  description: "Oh My Images (API ai)",
  example: "ohmyimages <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
