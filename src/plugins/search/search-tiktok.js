// @generated wudysoft-api — /api/search/tiktok (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/tiktok","name":"search-tiktok","versions":[1,2,3],"v":{"1":{"params":["query"],"required":["query"]},"2":{"params":["query","type"],"required":["query"]},"3":{"params":["query"],"required":["query"]}},"params":["query"],"required":["query"],"primary":"query","image":null,"title":"Tiktok"};

export default {
  name: "search-tiktok",
  aliases: ["searchtiktok"],
  description: "Tiktok (API search) · 3 versi",
  example: "search-tiktok <query> --v 3",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
