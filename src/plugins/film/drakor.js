// @generated wudysoft-api — /api/film/drakor (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"film/drakor","name":"drakor","versions":[1,2,3,4,5,6,7],"v":{"1":{"params":["action","id","query","code","genre"],"required":["action"],"actions":["genres","home","actors","recent_ranking","poster","get_actor","roles","seasons","get_comment","add_episode","add_movie","search","get_room","series","movies","posters","random"]},"2":{"params":["action","query","url","movie_id","tag"],"required":[],"actions":["home","search","detail","download"],"kind":"data","resp":["success","data"]},"3":{"params":["action","query","page","url"],"required":[]},"4":{"params":["search","url"],"required":[]},"5":{"params":["action","query","id","channel_id","category_id"],"required":["action"],"actions":["new_posts","ongoing","categories","search","get_category","get_post","update_view","get_related"]},"6":{"params":["action","id","query","email","password","no_hp","nama_lengkap","onesignal_id","user_id"],"required":["action"],"actions":["home","premium","app_config","list_drakor","list_drachin","list_reality","list_movie","list_series","get_movie","get_series","by_genre","search","suggestions","user_login","user_register","get_user"]},"7":{"params":["action","q","id","movie_id","streaming","episode_number"],"required":["action"],"actions":["auto_init","register","user_info","save_fcm","slider","latest","ongoing","trending","variety_show","by_genre","by_artist","origin_drama","origin_film","recommended","history","latest_on1","categories","search","get_info","is_fav","get_episodes","artist_list","comment_count","download_link","get_comments","get_artists","get_osts"]}},"params":["action","q","id","movie_id","streaming","episode_number"],"required":["action"],"actions":["auto_init","register","user_info","save_fcm","slider","latest","ongoing","trending","variety_show","by_genre","by_artist","origin_drama","origin_film","recommended","history","latest_on1","categories","search","get_info","is_fav","get_episodes","artist_list","comment_count","download_link","get_comments","get_artists","get_osts"],"primary":"q","image":null,"title":"Drakor"};

export default {
  name: "drakor",
  aliases: [],
  description: "Drakor (API film) · 7 versi",
  example: "drakor <q> --v 7",
  category: "Film",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
