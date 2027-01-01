// @generated wudysoft-api — /api/anime/anime-verse (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/anime-verse","name":"anime-verse","params":["action","limit"],"required":["action"],"actions":["home","trending","ongoing","movies","recommendations","banners","list","search","catalog","detail","episodes","episode","stream","genres"],"options":{"action":["home","trending","ongoing","movies","recommendations","banners","list","search","catalog","detail","episodes","episode","stream","genres"]},"primary":null,"image":null,"title":"Anime Verse","resp":["action"]};

export default {
  name: "anime-verse",
  aliases: ["animeverse"],
  description: "Anime Verse (API anime)",
  example: "anime-verse",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
