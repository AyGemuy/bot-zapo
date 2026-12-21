// @generated wudysoft-api — /api/anime/anime-kompi (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/anime-kompi","name":"anime-kompi","versions":[1,2],"params":["action","query","url"],"required":["action"],"actions":["search","detail","download","home"],"options":{"action":["search","detail","download","home"]},"primary":"query","image":null,"title":"Anime Kompi","resp":["action"]};

export default {
  name: "anime-kompi",
  aliases: ["animekompi"],
  description: "Anime Kompi (API anime) · 2 versi",
  example: "anime-kompi <query> --v 2",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
