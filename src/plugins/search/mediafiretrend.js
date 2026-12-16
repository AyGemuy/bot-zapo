// @generated wudysoft-api — /api/search/mediafiretrend
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/mediafiretrend",
  name: "mediafiretrend",
  params: ["query"],
  required: ["query"],
  primary: "query",
  image: null,
  title: "Mediafiretrend",
  kind: "data",
  resp: ["success", "results", "total", "error"]
};

export default {
  name: "mediafiretrend",
  aliases: [],
  description: "Mediafiretrend (API search)",
  example: "mediafiretrend <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
