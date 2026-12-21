// @generated wudysoft-api — /api/ai/ai-image
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/ai-image","name":"ai-image","params":[],"required":[],"primary":null,"image":null,"title":"Ai Image","kind":"image"};

export default {
  name: "ai-image",
  aliases: ["ai-aiimage"],
  description: "Ai Image (API ai)",
  example: "ai-image",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
