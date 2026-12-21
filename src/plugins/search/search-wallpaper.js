// @generated wudysoft-api — /api/search/wallpaper
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/wallpaper","name":"search-wallpaper","versions":[1,2,3,4,5,6,7],"params":["query","action","url","per_page","page"],"required":[],"actions":["search","info","download"],"options":{"action":["search","info","download"]},"primary":"query","image":null,"title":"Wallpaper","kind":"data","resp":["result"]};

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
