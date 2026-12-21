// @generated wudysoft-api — /api/ai/public-ai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/public-ai","name":"public-ai","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Public Ai"};

export default {
  name: "public-ai",
  aliases: ["publicai"],
  description: "Public Ai (API ai)",
  example: "public-ai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
