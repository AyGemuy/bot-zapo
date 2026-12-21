// @generated wudysoft-api — /api/ai/open-router (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/open-router","name":"openrouter","params":["action","prompt","input","model"],"required":["action"],"actions":["chat","image_gen","embeddings","status","check_key","models","credits","completions"],"primary":"prompt","image":null,"title":"Open Router"};

export default {
  name: "openrouter",
  aliases: ["open-router"],
  description: "Open Router (API ai)",
  example: "openrouter <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
