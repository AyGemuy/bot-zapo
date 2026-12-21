// @generated wudysoft-api — /api/film/drakor
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"film/drakor","name":"drakor","versions":[1,2,3,4,5,6,7],"params":["action","id","query","code","genre","url","movie_id","tag","page","search","channel_id","category_id","email","password","no_hp","nama_lengkap","onesignal_id","user_id","q","streaming","episode_number"],"required":[],"actions":["genres","home","actors","recent_ranking","poster","get_actor","roles","seasons","get_comment","add_episode","add_movie","search","get_room","series","movies","posters","random","detail","download","new_posts","ongoing","categories","get_category","get_post","update_view","get_related","premium","app_config","list_drakor","list_drachin","list_reality","list_movie","list_series","get_movie","get_series","by_genre","suggestions","user_login","user_register","get_user","auto_init","register","user_info","save_fcm","slider","latest","trending","variety_show","by_artist","origin_drama","origin_film","recommended","history","latest_on1","get_info","is_fav","get_episodes","artist_list","comment_count","download_link","get_comments","get_artists","get_osts"],"options":{"action":["genres","home","actors","recent_ranking","poster","get_actor","roles","seasons","get_comment","add_episode","add_movie","search","get_room","series","movies","posters","random","detail","download","new_posts","ongoing","categories","get_category","get_post","update_view","get_related","premium","app_config","list_drakor","list_drachin","list_reality","list_movie","list_series","get_movie","get_series","by_genre","suggestions","user_login","user_register","get_user","auto_init","register","user_info","save_fcm","slider","latest","trending","variety_show","by_artist","origin_drama","origin_film","recommended","history","latest_on1","get_info","is_fav","get_episodes","artist_list","comment_count","download_link","get_comments","get_artists","get_osts"]},"primary":"query","image":null,"title":"Drakor","kind":"data","resp":["success","data"]};

export default {
  name: "drakor",
  aliases: [],
  description: "Drakor (API film) · 7 versi",
  example: "drakor <query> --v 7",
  category: "Film",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
