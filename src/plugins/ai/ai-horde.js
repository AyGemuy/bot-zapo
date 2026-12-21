// @generated wudysoft-api — /api/ai/ai-horde (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/ai-horde","name":"ai-horde","params":["action","prompt"],"required":["action"],"actions":["image","chat","models","styles"],"options":{"action":["image","chat","models","styles"]},"primary":"prompt","image":null,"title":"Ai Horde"};

export default {
  name: "ai-horde",
  aliases: ["aihorde"],
  description: "Ai Horde (API ai)",
  example: "ai-horde <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
