// @generated wudysoft-api — /api/stalker/seawar (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"stalker/seawar","name":"seawar","params":["action","count"],"required":["action"],"actions":["stalk","statistics","search_users","search_name","power_rank","detail_rank","user_rank","search_alliance","alliances","alliance_members","server_info"],"options":{"action":["stalk","statistics","search_users","search_name","power_rank","detail_rank","user_rank","search_alliance","alliances","alliance_members","server_info"]},"primary":null,"image":null,"title":"Seawar","resp":["action"]};

export default {
  name: "seawar",
  aliases: [],
  description: "Seawar (API stalker)",
  example: "seawar",
  category: "Stalker",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
