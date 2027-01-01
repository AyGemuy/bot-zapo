// @generated wudysoft-api — /api/anime/animok (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/animok","name":"animok","params":["action","q","page"],"required":["action"],"actions":["home","search","suggest","details","season","genres","genre","list","jadwal","actor","status","spill","stream","packages","flash_sales","leaderboard","top_board","top_boards","top_board_rewards","badges","remote","events","event_detail","info","info_detail","learn_languages","profile","achievements"],"options":{"action":["home","search","suggest","details","season","genres","genre","list","jadwal","actor","status","spill","stream","packages","flash_sales","leaderboard","top_board","top_boards","top_board_rewards","badges","remote","events","event_detail","info","info_detail","learn_languages","profile","achievements"]},"primary":"q","image":null,"title":"Animok","resp":["action"]};

export default {
  name: "animok",
  aliases: [],
  description: "Animok (API anime)",
  example: "animok <q>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
