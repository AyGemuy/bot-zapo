// @generated wudysoft-api — /api/ai/search-land
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/search-land","name":"search-land","params":["prompt","action"],"required":["prompt","action"],"primary":"prompt","image":null,"title":"Search Land","kind":"data","resp":["success","result"]};

export default {
  name: "search-land",
  aliases: ["searchland"],
  description: "Search Land (API ai)",
  example: "search-land <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
