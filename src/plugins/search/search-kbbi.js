// @generated wudysoft-api — /api/search/kbbi
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/kbbi","name":"search-kbbi","versions":[1,2,3,4,5],"params":["query"],"required":[],"primary":"query","image":null,"title":"Kbbi","kind":"data","resp":["status","result","pesan","data","sumber","query","total_hasil","results","metadata"]};

export default {
  name: "search-kbbi",
  aliases: ["searchkbbi"],
  description: "Kbbi (API search) · 5 versi",
  example: "search-kbbi <query> --v 5",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
