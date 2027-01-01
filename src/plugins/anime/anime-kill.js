// @generated wudysoft-api — /api/anime/anime-kill (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/anime-kill","name":"anime-kill","params":["action","query","name","anime_id","ep_num","genre"],"required":["action"],"actions":["home","home_static","genres","schedule","search","detail","episodes","comments","stream","by_genre"],"options":{"action":["home","home_static","genres","schedule","search","detail","episodes","comments","stream","by_genre"]},"primary":"query","image":null,"title":"Anime Kill","resp":["status","action"]};

export default {
  name: "anime-kill",
  aliases: [],
  description: "Anime Kill (API anime)",
  example: "anime-kill <query>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
