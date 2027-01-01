// @generated wudysoft-api — /api/ai/cosmicup
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/cosmicup","name":"ai-cosmicup","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Cosmicup","kind":"text","resp":["status","message","result","chatID","token"]};

export default {
  name: "ai-cosmicup",
  aliases: ["aicosmicup"],
  description: "Cosmicup (API ai)",
  example: "ai-cosmicup <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
