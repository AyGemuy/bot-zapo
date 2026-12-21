// @generated wudysoft-api — /api/search/mediafire-trend
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/mediafire-trend","name":"mediafire-trend","params":["query"],"required":["query"],"primary":"query","image":null,"title":"Mediafire Trend","kind":"data","resp":["success","results","total","error"]};

export default {
  name: "mediafire-trend",
  aliases: ["mediafiretrend"],
  description: "Mediafire Trend (API search)",
  example: "mediafire-trend <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
