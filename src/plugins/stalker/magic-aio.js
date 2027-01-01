// @generated wudysoft-api — /api/stalker/magic-aio (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"stalker/magic-aio","name":"magic-aio","params":["action","board","limit","device_id","deviceId"],"required":["action"],"actions":["rank","player_rank","stalk","search","search_leaderboard","statistic_versions","friends","title_data","title_news","catalog","server_info","login","skins","weapons","equip_weapons","equip_items","perks","spells","leagues","worlds","modes","boards"],"options":{"action":["rank","player_rank","stalk","search","search_leaderboard","statistic_versions","friends","title_data","title_news","catalog","server_info","login","skins","weapons","equip_weapons","equip_items","perks","spells","leagues","worlds","modes","boards"]},"primary":null,"image":null,"title":"Magic Aio","resp":["action"]};

export default {
  name: "magic-aio",
  aliases: ["magicaio"],
  description: "Magic Aio (API stalker)",
  example: "magic-aio",
  category: "Stalker",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
