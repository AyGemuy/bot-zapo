// @generated wudysoft-api — /api/stalker/mwt (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"stalker/mwt","name":"mwt","params":["action","statistic","custom_id","customId"],"required":["action"],"actions":["stalk","search_player","rank","rank_around","states","names","clans","clan_detail","clan_rating","clan_members","server_info","title_data","units","weapons","static_data","login"],"options":{"action":["stalk","search_player","rank","rank_around","states","names","clans","clan_detail","clan_rating","clan_members","server_info","title_data","units","weapons","static_data","login"]},"primary":null,"image":null,"title":"Mwt","resp":["action"]};

export default {
  name: "mwt",
  aliases: [],
  description: "Mwt (API stalker)",
  example: "mwt",
  category: "Stalker",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
