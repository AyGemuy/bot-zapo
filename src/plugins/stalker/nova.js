// @generated wudysoft-api — /api/stalker/nova (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"stalker/nova","name":"nova","params":["action","uin"],"required":["action"],"actions":["stalk","stalk_many","search_player","search_union","player_rank","rank_list","alliance_list","alliance_profile","alliance_detail","union_war","battle_history","server_info","lookup_name","register"],"options":{"action":["stalk","stalk_many","search_player","search_union","player_rank","rank_list","alliance_list","alliance_profile","alliance_detail","union_war","battle_history","server_info","lookup_name","register"]},"primary":null,"image":null,"title":"Nova","resp":["action"]};

export default {
  name: "nova",
  aliases: [],
  description: "Nova (API stalker)",
  example: "nova",
  category: "Stalker",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
