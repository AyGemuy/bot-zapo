// @generated wudysoft-api — /api/ai/cai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/cai","name":"ai-cai","params":["action","query","prompt"],"required":["action"],"actions":["search","chat","image"],"options":{"action":["search","chat","image"]},"primary":"prompt","image":null,"title":"Cai"};

export default {
  name: "ai-cai",
  aliases: ["aicai"],
  description: "Cai (API ai)",
  example: "ai-cai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
