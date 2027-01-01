// @generated wudysoft-api — /api/search/justwatch (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/justwatch","name":"justwatch","params":["action","q","country","first","with_offers"],"required":["action"],"actions":["search","catalog","popular","trending","detail","offers","providers","free_providers","countries","languages","genres","new_titles","upcoming","price_drops","premiere_upcoming","charts","person","search_people","filmography","seasons","episodes","similar","free_movies","provider_catalog","resolve_url","app_info"],"options":{"action":["search","catalog","popular","trending","detail","offers","providers","free_providers","countries","languages","genres","new_titles","upcoming","price_drops","premiere_upcoming","charts","person","search_people","filmography","seasons","episodes","similar","free_movies","provider_catalog","resolve_url","app_info"]},"primary":"q","image":null,"title":"Justwatch","resp":["action"]};

export default {
  name: "justwatch",
  aliases: [],
  description: "Justwatch (API search)",
  example: "justwatch <q>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
