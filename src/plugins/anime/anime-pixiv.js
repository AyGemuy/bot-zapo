// @generated wudysoft-api — /api/anime/pixiv
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/pixiv","name":"anime-pixiv","params":["action","word","keyword","tag","id","ids","name"],"required":["action"],"actions":["recommend_id","history","user_status","user_settings","index_top","illust_new_pc","user_history","user_extra","search","search_pc","tags","tag_correlation","tag_stories","ugoira","detail","comments_root","comment_touch","recommend_init","illust_bookmarks"],"options":{"action":["recommend_id","history","user_status","user_settings","index_top","illust_new_pc","user_history","user_extra","search","search_pc","tags","tag_correlation","tag_stories","ugoira","detail","comments_root","comment_touch","recommend_init","illust_bookmarks"]},"primary":"id","image":null,"title":"Pixiv","kind":"data","resp":["status","action","result"]};

export default {
  name: "anime-pixiv",
  aliases: ["animepixiv"],
  description: "Pixiv (API anime)",
  example: "anime-pixiv <id>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
