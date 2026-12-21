// @generated wudysoft-api — /api/ai/search-land
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/search-land","name":"searchland","params":["prompt","action"],"required":["prompt","action"],"primary":"prompt","image":null,"title":"Search Land","kind":"data","resp":["success","result"]};

export default {
  name: "searchland",
  aliases: ["search-land"],
  description: "Search Land (API ai)",
  example: "searchland <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
