// @generated wudysoft-api — /api/ai/ai-writer-qwen (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/ai-writer-qwen","name":"ai-writer-qwen","params":["action","prompt","api_key","apiKey","sse"],"required":["action"],"actions":["chat","stream","models"],"options":{"action":["chat","stream","models"]},"primary":"prompt","image":null,"title":"Ai Writer Qwen","resp":["action"]};

export default {
  name: "ai-writer-qwen",
  aliases: ["aiwriterqwen"],
  description: "Ai Writer Qwen (API ai)",
  example: "ai-writer-qwen <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
