// @generated wudysoft-api — /api/ai/natural-readers
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/natural-readers","name":"natural-readers","params":["action"],"required":["action"],"primary":null,"image":null,"title":"Natural Readers","kind":"data","resp":["status","action","result"]};

export default {
  name: "natural-readers",
  aliases: [],
  description: "Natural Readers (API ai)",
  example: "natural-readers",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
