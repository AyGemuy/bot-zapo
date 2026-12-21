// @generated wudysoft-api — /api/search/wallpaper/unsplash
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/wallpaper/unsplash","name":"wallpaper-unsplash","versions":[1,2],"v":{"1":{"params":["action","username","id","query","title"],"required":["action"],"actions":["me","update_me","user","user_photos","photos","photo","random_photo","search_photos","search_collections","search_users","collections","collection","create_collection","topics","total_stats"]},"2":{"params":["query"],"required":["query"],"kind":"data","resp":["result"]}},"params":["query"],"required":["query"],"primary":"query","image":null,"title":"Wallpaper Unsplash","kind":"data","resp":["result"]};

export default {
  name: "wallpaper-unsplash",
  aliases: ["wallpaperunsplash"],
  description: "Wallpaper Unsplash (API search) · 2 versi",
  example: "wallpaper-unsplash <query> --v 2",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
