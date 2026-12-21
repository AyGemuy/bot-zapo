// @generated wudysoft-api — /api/search/mediafire-trend
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/mediafire-trend","name":"mediafiretrend","params":["query"],"required":["query"],"primary":"query","image":null,"title":"Mediafire Trend","kind":"data","resp":["success","results","total","error"]};

export default {
  name: "mediafiretrend",
  aliases: ["mediafire-trend"],
  description: "Mediafire Trend (API search)",
  example: "mediafiretrend <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
