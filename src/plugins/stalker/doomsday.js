// @generated wudysoft-api — /api/stalker/doomsday (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"stalker/doomsday","name":"doomsday","params":["action","type","board_id","count"],"required":["action"],"actions":["lookup","show_info","show_info_extend","search_id","search_name","search_invitee","lord_info","kill","battle_stats","world_city","kingdom_city","rank","self_rank","hero","pet","troop_equip","pompeii","social_like","growth","free_arena","cross_arena","troop_farm","troop_farm_side","create_guest","constants"],"options":{"action":["lookup","show_info","show_info_extend","search_id","search_name","search_invitee","lord_info","kill","battle_stats","world_city","kingdom_city","rank","self_rank","hero","pet","troop_equip","pompeii","social_like","growth","free_arena","cross_arena","troop_farm","troop_farm_side","create_guest","constants"]},"primary":null,"image":null,"title":"Doomsday","resp":["action"]};

export default {
  name: "doomsday",
  aliases: [],
  description: "Doomsday (API stalker)",
  example: "doomsday",
  category: "Stalker",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
