// @generated wudysoft-api — /api/ai/snappy-it
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/snappy-it","name":"snappy-it","params":["image"],"required":["image"],"primary":null,"image":"image","title":"Snappy It","kind":"data","resp":["status","result","token"]};

export default {
  name: "snappy-it",
  aliases: [],
  description: "Snappy It (API ai)",
  example: "snappy-it",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
