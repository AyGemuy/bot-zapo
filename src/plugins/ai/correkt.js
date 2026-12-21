// @generated wudysoft-api — /api/ai/correkt
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/correkt","name":"correkt","params":["action"],"required":[],"actions":["search","serp"],"primary":null,"image":null,"title":"Correkt","kind":"data","resp":["result"]};

export default {
  name: "correkt",
  aliases: [],
  description: "Correkt (API ai)",
  example: "correkt",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
