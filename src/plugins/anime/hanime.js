// @generated wudysoft-api — /api/anime/hanime (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/hanime","name":"hanime","versions":[1,2],"v":{"1":{"params":["action","query","slug"],"required":["action"],"actions":["search","detail","franchise","streams","trending","browse"]},"2":{"params":["action","token","email","password","id","video_id","reply_id","q","type","tag","page","channel_id"],"required":["action"],"actions":["login","login_summary","get_coins","get_info","get_video","get_comments","get_comment_replies","get_recent_uploads","get_newest_releases","get_trending","search_by_post","search_by_get","get_browse_index","browse_by_tag","get_my_user","get_user","get_community_uploads","filter_community_uploads"]}},"params":["action","token","email","password","id","video_id","reply_id","q","type","tag","page","channel_id"],"required":["action"],"actions":["login","login_summary","get_coins","get_info","get_video","get_comments","get_comment_replies","get_recent_uploads","get_newest_releases","get_trending","search_by_post","search_by_get","get_browse_index","browse_by_tag","get_my_user","get_user","get_community_uploads","filter_community_uploads"],"primary":"q","image":null,"title":"Hanime"};

export default {
  name: "hanime",
  aliases: [],
  description: "Hanime (API anime) · 2 versi",
  example: "hanime <q> --v 2",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
