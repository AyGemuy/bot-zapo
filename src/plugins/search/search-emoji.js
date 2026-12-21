// @generated wudysoft-api — /api/search/search-emoji
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/search-emoji","name":"search-emoji","params":["emoji"],"required":["emoji"],"primary":"emoji","image":null,"title":"Search Emoji","kind":"data","resp":["status","result","error"]};

export default {
  name: "search-emoji",
  aliases: [],
  description: "Search Emoji (API search)",
  example: "search-emoji <emoji>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
