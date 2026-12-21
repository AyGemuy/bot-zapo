// @generated wudysoft-api — /api/search/wallpaper
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/wallpaper","name":"search-wallpaper","versions":[1,2,3,4,5,6,7],"v":{"1":{"params":["query"],"required":["query"]},"2":{"params":["query"],"required":["query"]},"3":{"params":["query"],"required":["query"],"kind":"data","resp":["result"]},"4":{"params":["action","url","query"],"required":[],"actions":["search","info","download"]},"5":{"params":["query","per_page"],"required":[]},"6":{"params":["query"],"required":["query"],"kind":"data","resp":["result"]},"7":{"params":["query","page"],"required":["query"],"kind":"data","resp":["result"]}},"params":["query","page"],"required":["query"],"primary":"query","image":null,"title":"Wallpaper","kind":"data","resp":["result"]};

export default {
  name: "search-wallpaper",
  aliases: ["searchwallpaper"],
  description: "Wallpaper (API search) · 7 versi",
  example: "search-wallpaper <query> --v 7",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
