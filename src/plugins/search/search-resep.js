// @generated wudysoft-api — /api/search/resep (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/resep","name":"search-resep","versions":[1,2,3,4],"params":["query","action"],"required":[],"actions":["home","search","list","detail","comments","related"],"options":{"action":["home","search","list","detail","comments","related"]},"primary":"query","image":null,"title":"Resep","kind":"data","resp":["total","list","total_results_on_page","limit"]};

export default {
  name: "search-resep",
  aliases: ["searchresep"],
  description: "Resep (API search) · 4 versi",
  example: "search-resep <query> --v 4",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
