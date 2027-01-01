// @generated wudysoft-api — /api/stalker/sword-x-staff (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"stalker/sword-x-staff","name":"sword-x-staff","params":["action"],"required":["action"],"actions":["game_info","news_categories","news_list","news_detail","top_news","media_categories","media_list","server_list","app_info","community_stats","discord_stats","regional_news","redeem_codes","classes","tier_list"],"options":{"action":["game_info","news_categories","news_list","news_detail","top_news","media_categories","media_list","server_list","app_info","community_stats","discord_stats","regional_news","redeem_codes","classes","tier_list"]},"primary":null,"image":null,"title":"Sword X Staff","resp":["action"]};

export default {
  name: "sword-x-staff",
  aliases: ["swordxstaff"],
  description: "Sword X Staff (API stalker)",
  example: "sword-x-staff",
  category: "Stalker",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
