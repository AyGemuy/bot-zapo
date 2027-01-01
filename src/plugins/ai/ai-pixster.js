// @generated wudysoft-api — /api/ai/pixster
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/pixster","name":"ai-pixster","params":[],"required":[],"primary":null,"image":null,"title":"Pixster","kind":"text","resp":["status","mode","timestamp","available_models","data","message","details"]};

export default {
  name: "ai-pixster",
  aliases: ["aipixster"],
  description: "Pixster (API ai)",
  example: "ai-pixster",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
