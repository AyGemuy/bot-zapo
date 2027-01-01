// @generated wudysoft-api — /api/stalker/frag (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"stalker/frag","name":"frag","params":["action","count"],"required":["action"],"actions":["stalk","stalk_batch","search_player","rank","rank_ids","rank_score","rank_around","season_history","club_search","club_detail","clubmates","units","static_data","server_info","register","login"],"options":{"action":["stalk","stalk_batch","search_player","rank","rank_ids","rank_score","rank_around","season_history","club_search","club_detail","clubmates","units","static_data","server_info","register","login"]},"primary":null,"image":null,"title":"Frag","resp":["action"]};

export default {
  name: "frag",
  aliases: [],
  description: "Frag (API stalker)",
  example: "frag",
  category: "Stalker",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
