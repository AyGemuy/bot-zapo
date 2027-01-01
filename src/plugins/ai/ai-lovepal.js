// @generated wudysoft-api — /api/ai/lovepal
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/lovepal","name":"ai-lovepal","params":["image"],"required":["image"],"primary":null,"image":"image","title":"Lovepal","kind":"data","resp":["status","result"]};

export default {
  name: "ai-lovepal",
  aliases: ["ailovepal"],
  description: "Lovepal (API ai)",
  example: "ai-lovepal",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
