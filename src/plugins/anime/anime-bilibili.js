// @generated wudysoft-api — /api/anime/bilibili (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/bilibili","name":"anime-bilibili","params":["action","q","page_size","locale","s_locale","raw"],"required":["action"],"actions":["search","suggest","video","playurl","subtitles","comments","user","trending","top","timeline","season","episodes","download"],"options":{"action":["search","suggest","video","playurl","subtitles","comments","user","trending","top","timeline","season","episodes","download"]},"primary":"q","image":null,"title":"Bilibili","resp":["action"]};

export default {
  name: "anime-bilibili",
  aliases: ["animebilibili"],
  description: "Bilibili (API anime)",
  example: "anime-bilibili <q>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
