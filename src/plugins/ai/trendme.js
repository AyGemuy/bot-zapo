// @generated wudysoft-api — /api/ai/trendme
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/trendme","name":"trendme","params":["imageUrl"],"required":["imageUrl"],"primary":null,"image":"imageUrl","title":"Trendme","kind":"image"};

export default {
  name: "trendme",
  aliases: [],
  description: "Trendme (API ai)",
  example: "trendme",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
