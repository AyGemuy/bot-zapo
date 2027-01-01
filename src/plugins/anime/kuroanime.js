// @generated wudysoft-api — /api/anime/kuroanime (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/kuroanime","name":"kuroanime","params":["action","id","mal_id"],"required":["action"],"actions":["home","browse","discover","search","detail","detail_full","related","schedule","episode_info","stream","flix_open","subtitle","subtitle_cache","media_meta","probe_stream","characters","comments","journal","journal_post","chat_rooms","recent_users","site_status","app_info","manga_sources","manga_browse","manga_search","manga_detail","manga_chapters","manga_pages"],"options":{"action":["home","browse","discover","search","detail","detail_full","related","schedule","episode_info","stream","flix_open","subtitle","subtitle_cache","media_meta","probe_stream","characters","comments","journal","journal_post","chat_rooms","recent_users","site_status","app_info","manga_sources","manga_browse","manga_search","manga_detail","manga_chapters","manga_pages"]},"primary":"id","image":null,"title":"Kuroanime","resp":["action"]};

export default {
  name: "kuroanime",
  aliases: [],
  description: "Kuroanime (API anime)",
  example: "kuroanime <id>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
