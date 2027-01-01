// @generated wudysoft-api — /api/search/twibbon
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/twibbon","name":"search-twibbon","versions":[1,2],"params":["query"],"required":["query"],"primary":"query","image":null,"title":"Twibbon","kind":"data","resp":["total","campaigns","currentPage","hasMore","results"]};

export default {
  name: "search-twibbon",
  aliases: ["searchtwibbon"],
  description: "Twibbon (API search) · 2 versi",
  example: "search-twibbon <query> --v 2",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
