// @generated wudysoft-api — /api/ai/the-better
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/the-better","name":"the-better","params":["action","prompt","mode","image"],"required":["action"],"actions":["templates","generate"],"options":{"action":["templates","generate"]},"primary":"prompt","image":"image","title":"The Better","kind":"data","resp":["status","action","result"]};

export default {
  name: "the-better",
  aliases: [],
  description: "The Better (API ai)",
  example: "the-better <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
