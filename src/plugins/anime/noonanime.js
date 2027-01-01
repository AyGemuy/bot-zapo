// @generated wudysoft-api — /api/anime/noonanime (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/noonanime","name":"noonanime","params":["action","q","raw"],"required":["action"],"actions":["search","suggestions","home","spotlight","info","episodes","stream","servers","recent_episodes","recent_added","completed","new_releases","most_viewed","popular","by_type","genres","by_genre","schedule","player_url","media_proxy","providers"],"options":{"action":["search","suggestions","home","spotlight","info","episodes","stream","servers","recent_episodes","recent_added","completed","new_releases","most_viewed","popular","by_type","genres","by_genre","schedule","player_url","media_proxy","providers"]},"primary":"q","image":null,"title":"Noonanime","resp":["action"]};

export default {
  name: "noonanime",
  aliases: [],
  description: "Noonanime (API anime)",
  example: "noonanime <q>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
