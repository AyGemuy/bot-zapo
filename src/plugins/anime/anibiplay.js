// @generated wudysoft-api — /api/anime/anibiplay
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/anibiplay","name":"anibiplay","params":["action"],"required":["action"],"actions":["quick_search","anime_list","anime_detail","anime_stream","manga_list","manga_detail","manga_read","novel_list","novel_detail","novel_read"],"options":{"action":["quick_search","anime_list","anime_detail","anime_stream","manga_list","manga_detail","manga_read","novel_list","novel_detail","novel_read"]},"primary":null,"image":null,"title":"Anibiplay","kind":"data","resp":["status","result"]};

export default {
  name: "anibiplay",
  aliases: [],
  description: "Anibiplay (API anime)",
  example: "anibiplay",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
