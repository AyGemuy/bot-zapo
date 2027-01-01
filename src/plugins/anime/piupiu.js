// @generated wudysoft-api — /api/anime/piupiu (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/piupiu","name":"piupiu","params":["action","q","page"],"required":["action"],"actions":["home","search","suggest","details","season","genres","genre","list","jadwal","actor","status","spill","stream","packages","flash_sales","leaderboard","top_board","top_boards","top_board_rewards","badges","remote","events","event_detail","info","info_detail","learn_languages","profile","achievements","room_list","livechat","stickers","bg_covers"],"options":{"action":["home","search","suggest","details","season","genres","genre","list","jadwal","actor","status","spill","stream","packages","flash_sales","leaderboard","top_board","top_boards","top_board_rewards","badges","remote","events","event_detail","info","info_detail","learn_languages","profile","achievements","room_list","livechat","stickers","bg_covers"]},"primary":"q","image":null,"title":"Piupiu","resp":["action"]};

export default {
  name: "piupiu",
  aliases: [],
  description: "Piupiu (API anime)",
  example: "piupiu <q>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
