// @generated wudysoft-api — /api/game/kingdom-rush (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"game/kingdom-rush","name":"kingdom-rush","params":["action","category"],"required":["action"],"actions":["news","news_detail","news_categories","promo_news","support","support_article","support_search","about","strategy_guide","wiki_search","wiki_page","wiki_category","heroes","towers","enemies","levels","achievements","app_info","server_info"],"options":{"action":["news","news_detail","news_categories","promo_news","support","support_article","support_search","about","strategy_guide","wiki_search","wiki_page","wiki_category","heroes","towers","enemies","levels","achievements","app_info","server_info"]},"primary":null,"image":null,"title":"Kingdom Rush","resp":["action"]};

export default {
  name: "kingdom-rush",
  aliases: ["kingdomrush"],
  description: "Kingdom Rush (API game)",
  example: "kingdom-rush",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
