// @generated wudysoft-api — /api/anime/anime-indo
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/anime-indo","name":"anime-animeindo","params":["action","query","url"],"required":[],"actions":["latest","search","detail","download"],"primary":"query","image":null,"title":"Anime Indo","kind":"data","resp":["data"]};

export default {
  name: "anime-animeindo",
  aliases: ["animeanimeindo","anime-indo"],
  description: "Anime Indo (API anime)",
  example: "anime-animeindo <query>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
