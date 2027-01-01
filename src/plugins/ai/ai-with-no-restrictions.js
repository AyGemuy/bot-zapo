// @generated wudysoft-api — /api/ai/ai-with-no-restrictions
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/ai-with-no-restrictions","name":"ai-with-no-restrictions","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Ai With No Restrictions","kind":"data","resp":["status","result"]};

export default {
  name: "ai-with-no-restrictions",
  aliases: [],
  description: "Ai With No Restrictions (API ai)",
  example: "ai-with-no-restrictions <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
