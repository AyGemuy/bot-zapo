// @generated wudysoft-api — /api/ai/ai-writer (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/ai-writer","name":"ai-writer","params":["action","prompt"],"required":["action"],"actions":["model","chat","image"],"options":{"action":["model","chat","image"]},"primary":"prompt","image":null,"title":"Ai Writer","resp":["status","action"]};

export default {
  name: "ai-writer",
  aliases: ["aiwriter"],
  description: "Ai Writer (API ai)",
  example: "ai-writer <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
