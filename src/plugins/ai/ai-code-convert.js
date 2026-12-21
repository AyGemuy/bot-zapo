// @generated wudysoft-api — /api/ai/code-convert (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/code-convert","name":"ai-code-convert","params":[],"required":[],"primary":null,"image":null,"title":"Code Convert"};

export default {
  name: "ai-code-convert",
  aliases: ["aicodeconvert","codeconvert"],
  description: "Code Convert (API ai)",
  example: "ai-code-convert",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
