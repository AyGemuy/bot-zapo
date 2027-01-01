// @generated wudysoft-api — /api/anime/samehadaku (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/samehadaku","name":"anime-samehadaku","versions":[1,2,3],"params":["action","query","url","id"],"required":[],"actions":["search","detail","download","home","schedule","stream"],"options":{"action":["search","detail","download","home","schedule","stream"]},"primary":"query","image":null,"title":"Samehadaku"};

export default {
  name: "anime-samehadaku",
  aliases: ["animesamehadaku"],
  description: "Samehadaku (API anime) · 3 versi",
  example: "anime-samehadaku <query> --v 3",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
