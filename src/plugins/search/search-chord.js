// @generated wudysoft-api — /api/search/chord (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/chord","name":"search-chord","versions":[1,2,3,4,5],"params":["action","query","url","id"],"required":["action"],"actions":["search","detail","latest","popular","keyword_rec","popular_all","chord_rec","artist_popular","by_singer","home"],"options":{"action":["search","detail","latest","popular","keyword_rec","popular_all","chord_rec","artist_popular","by_singer","home"]},"primary":"query","image":null,"title":"Chord"};

export default {
  name: "search-chord",
  aliases: ["searchchord"],
  description: "Chord (API search) · 5 versi",
  example: "search-chord <query> --v 5",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
