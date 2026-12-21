// @generated wudysoft-api — /api/ai/meer
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/meer","name":"meer","params":["text","prompt"],"required":["text"],"primary":"text","image":null,"title":"Meer","kind":"data","resp":["result"]};

export default {
  name: "meer",
  aliases: [],
  description: "Meer (API ai)",
  example: "meer <text>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
