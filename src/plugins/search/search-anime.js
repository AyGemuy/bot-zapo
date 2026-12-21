// @generated wudysoft-api — /api/search/anime
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/anime","name":"search-anime","params":["service","action","query","page","url"],"required":[],"options":{"service":["neonime","anoboy","otakudesu","kiryuu","mangatoon","kusonime","komiku","animebatch","doujindesu","nekopoi","nhentai","komikcast","oploverz","meganei"]},"primary":"query","image":null,"title":"Anime","kind":"data","resp":["success","results"]};

export default {
  name: "search-anime",
  aliases: ["searchanime"],
  description: "Anime (API search)",
  example: "search-anime <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
