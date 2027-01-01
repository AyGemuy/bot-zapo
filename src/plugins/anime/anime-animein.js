// @generated wudysoft-api — /api/anime/animein (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/animein","name":"anime-animein","params":["action","limit"],"required":["action"],"actions":["home","popular","hot","new","random","latest","trailers","search","movies","genre","year","studio","type","detail","episodes","stream","schedule","genres","years","setup","maintenance","login"],"options":{"action":["home","popular","hot","new","random","latest","trailers","search","movies","genre","year","studio","type","detail","episodes","stream","schedule","genres","years","setup","maintenance","login"]},"primary":null,"image":null,"title":"Animein","resp":["action"]};

export default {
  name: "anime-animein",
  aliases: ["animeanimein"],
  description: "Animein (API anime)",
  example: "anime-animein",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
