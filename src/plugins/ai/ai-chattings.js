// @generated wudysoft-api — /api/ai/ai-chattings (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/ai-chattings","name":"ai-chattings","params":["action","query","prompt"],"required":["action"],"actions":["search","chat"],"options":{"action":["search","chat"]},"primary":"prompt","image":null,"title":"Ai Chattings"};

export default {
  name: "ai-chattings",
  aliases: ["aichattings"],
  description: "Ai Chattings (API ai)",
  example: "ai-chattings <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
