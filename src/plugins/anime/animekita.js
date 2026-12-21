// @generated wudysoft-api — /api/anime/anime-kita
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/anime-kita","name":"animekita","params":["action","type","keyword","series_name","url","id","series_id","room_id","post_id","episode_id","ref"],"required":["action"],"actions":["jadwal","data","movie","ongoing","recom","search","rel_search","list","genre","series","series_id","eps","chap","pin","nobar","riwayat","sub_pin","login","logout","status","regen","user_details","user_complex","leaderboard","balasan_series","notif","app_config","set_history","pub_chat","pub_chat_ticky","add_pub_chat","nobar_chat","add_nobar_chat","room_data","room_member","join_room","leave_room","set_room_data","set_room_eps","nobar_room","comments","comments_filter","replies","comment_total","comment_bg","likes","like_dislike","pins","pin_categories","pin_list","pin_overview","report","prices","check_invoice"],"primary":"url","image":null,"title":"Anime Kita","kind":"data","resp":["status","action","data"]};

export default {
  name: "animekita",
  aliases: ["anime-kita"],
  description: "Anime Kita (API anime)",
  example: "animekita <url>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
