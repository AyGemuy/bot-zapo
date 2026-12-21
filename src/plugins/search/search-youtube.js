// @generated wudysoft-api — /api/search/youtube (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/youtube","name":"search-youtube","versions":[1,2,3,4,5,6],"v":{"1":{"params":["query"],"required":["query"],"kind":"data","resp":["result"]},"2":{"params":["query"],"required":["query"],"kind":"data","resp":["result"]},"3":{"params":["query","limit"],"required":[]},"4":{"params":["action","query","url"],"required":["action"],"actions":["search","detail"]},"5":{"params":["query"],"required":["query"]},"6":{"params":["query"],"required":["query"]}},"params":["query"],"required":["query"],"primary":"query","image":null,"title":"Youtube"};

export default {
  name: "search-youtube",
  aliases: ["searchyoutube"],
  description: "Youtube (API search) · 6 versi",
  example: "search-youtube <query> --v 6",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
