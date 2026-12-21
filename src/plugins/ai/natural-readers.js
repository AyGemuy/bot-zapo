// @generated wudysoft-api — /api/ai/natural-readers
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/natural-readers","name":"natural-readers","params":["action","prompt","text","model","context","history","temperature"],"required":[],"actions":["ask","chat","models","model_list"],"primary":"prompt","image":null,"title":"Natural Readers","kind":"data","resp":["status","action","result"]};

export default {
  name: "natural-readers",
  aliases: [],
  description: "Natural Readers (API ai)",
  example: "natural-readers <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
