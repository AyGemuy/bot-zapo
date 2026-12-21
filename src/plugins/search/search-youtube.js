// @generated wudysoft-api — /api/search/youtube
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/youtube","name":"search-youtube","versions":[1,2,3,4,5,6],"params":["query","limit","action","url"],"required":[],"actions":["search","detail"],"options":{"action":["search","detail"]},"primary":"query","image":null,"title":"Youtube","kind":"data","resp":["result"]};

export default {
  name: "search-youtube",
  aliases: ["searchyoutube"],
  description: "Youtube (API search) · 6 versi",
  example: "search-youtube <query> --v 6",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
