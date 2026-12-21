// @generated wudysoft-api — /api/anime/skuy (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/skuy","name":"skuy","params":["action","query","animeId","episodeNumber"],"required":["action"],"actions":["login","spotlight","genres","latest","popular","upcoming","short_drama","movies","manga_popular","search","search_manga","anime_detail","episodes","stream"],"options":{"action":["login","spotlight","genres","latest","popular","upcoming","short_drama","movies","manga_popular","search","search_manga","anime_detail","episodes","stream"]},"primary":"query","image":null,"title":"Skuy","resp":["status","action"]};

export default {
  name: "skuy",
  aliases: [],
  description: "Skuy (API anime)",
  example: "skuy <query>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
