// @generated wudysoft-api — /api/search/terabox (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/terabox","name":"search-terabox","versions":[1],"v":{"1":{"params":["action","query","limit","detail","id","lastPostTime"],"required":["action"],"actions":["search","detail"]}},"params":["action","query","limit","detail","id","lastPostTime"],"required":["action"],"actions":["search","detail"],"primary":"query","image":null,"title":"Terabox"};

export default {
  name: "search-terabox",
  aliases: ["searchterabox"],
  description: "Terabox (API search) · 1 versi",
  example: "search-terabox <query> --v 1",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
