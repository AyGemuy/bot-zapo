// @generated wudysoft-api — /api/ai/pixa-ai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/pixa-ai","name":"pixa-ai","params":["action","conversation_id"],"required":["action"],"actions":["profile","credits","models","modes","conv","visuals","templates","ugc","resume","generate"],"options":{"action":["profile","credits","models","modes","conv","visuals","templates","ugc","resume","generate"]},"primary":null,"image":null,"title":"Pixa Ai","resp":["status","action"]};

export default {
  name: "pixa-ai",
  aliases: ["pixaai"],
  description: "Pixa Ai (API ai)",
  example: "pixa-ai",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
