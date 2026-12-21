// @generated wudysoft-api — /api/anime/pixiv
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/pixiv","name":"anime-pixiv","params":["action","word","keyword","tag","id","ids","name"],"required":["action"],"actions":["recommend_id","history","user_status","user_settings","index_top","illust_new_pc","user_history","user_extra","search","search_pc","tags","tag_correlation","tag_stories","ugoira","detail","comments_root","comment_touch","recommend_init","illust_bookmarks","user_home","user_detail","user_illusts","user_bookmarks","user_info","user_illust_bookmarks","user_bookmark_tags","user_latest","user_profile_top","user_profile_all","detail_many","tags_frequent","recommend_users","recommend_illust_list","get_user_profile","user_profile_illusts","user_illusts_tag","rank","rank_new","rank_ajax","popular","popular_r18","add_bookmark","del_bookmark","set_restrict","set_lang","set_ads","contest"],"primary":"id","image":null,"title":"Pixiv","kind":"data","resp":["status","action","result"]};

export default {
  name: "anime-pixiv",
  aliases: ["animepixiv","pixiv"],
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
