// @generated wudysoft-api — /api/ai/algolia
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/algolia","name":"ai-algolia","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Algolia","kind":"data","resp":["status","result"]};

export default {
  name: "ai-algolia",
  aliases: ["aialgolia"],
  description: "Algolia (API ai)",
  example: "ai-algolia <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
