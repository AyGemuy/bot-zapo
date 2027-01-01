// @generated wudysoft-api — /api/ai/img2go (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/img2go","name":"ai-img2go","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Img2go"};

export default {
  name: "ai-img2go",
  aliases: ["aiimg2go"],
  description: "Img2go (API ai)",
  example: "ai-img2go <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
