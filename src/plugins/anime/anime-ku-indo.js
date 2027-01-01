// @generated wudysoft-api — /api/anime/anime-ku-indo (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/anime-ku-indo","name":"anime-ku-indo","params":["action","query","url"],"required":["action"],"actions":["home","search","detail","download","anime_list","ongoing","top_rating","movie","schedule"],"options":{"action":["home","search","detail","download","anime_list","ongoing","top_rating","movie","schedule"]},"primary":"query","image":null,"title":"Anime Ku Indo"};

export default {
  name: "anime-ku-indo",
  aliases: [],
  description: "Anime Ku Indo (API anime)",
  example: "anime-ku-indo <query>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
