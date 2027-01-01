// @generated wudysoft-api — /api/anime/anime-play (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/anime-play","name":"anime-play","params":["action","q"],"required":["action"],"actions":["home","search","catalog","genres","by_genre","best","detail","episodes","stream","random"],"options":{"action":["home","search","catalog","genres","by_genre","best","detail","episodes","stream","random"]},"primary":"q","image":null,"title":"Anime Play","resp":["action"]};

export default {
  name: "anime-play",
  aliases: ["animeplay"],
  description: "Anime Play (API anime)",
  example: "anime-play <q>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
