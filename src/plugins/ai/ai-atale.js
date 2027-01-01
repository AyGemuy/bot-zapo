// @generated wudysoft-api — /api/ai/atale (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/atale","name":"ai-atale","params":["action","query","prompt"],"required":["action"],"actions":["home","search","chat"],"options":{"action":["home","search","chat"]},"primary":"prompt","image":null,"title":"Atale","resp":["status","action"]};

export default {
  name: "ai-atale",
  aliases: ["aiatale"],
  description: "Atale (API ai)",
  example: "ai-atale <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
