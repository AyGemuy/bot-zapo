// @generated wudysoft-api — /api/anime/anime-kita
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/anime-kita","name":"anime-kita","params":["action","type","keyword","series_name","url","id","series_id","room_id","post_id","episode_id","ref"],"required":["action"],"actions":["jadwal","data","movie","ongoing","recom","search","rel_search","list","genre","series","series_id","eps","chap","pin","nobar","riwayat"],"options":{"action":["jadwal","data","movie","ongoing","recom","search","rel_search","list","genre","series","series_id","eps","chap","pin","nobar","riwayat"]},"primary":"url","image":null,"title":"Anime Kita","kind":"data","resp":["status","action","data"]};

export default {
  name: "anime-kita",
  aliases: ["animekita"],
  description: "Anime Kita (API anime)",
  example: "anime-kita <url>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
