// @generated wudysoft-api — /api/news/inews (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"news/inews","name":"inews","params":["action","q"],"required":["action"],"actions":["home","channels","channel","subchannel","regional","multimedia","inews_tv","indeks","populer","tag","topic","author","search","load_more","load_channels","audio","short","breaking_news","article","rss","sitemap","playlist","streaming","trending_topics"],"options":{"action":["home","channels","channel","subchannel","regional","multimedia","inews_tv","indeks","populer","tag","topic","author","search","load_more","load_channels","audio","short","breaking_news","article","rss","sitemap","playlist","streaming","trending_topics"]},"primary":"q","image":null,"title":"Inews","resp":["action"]};

export default {
  name: "inews",
  aliases: [],
  description: "Inews (API news)",
  example: "inews <q>",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
