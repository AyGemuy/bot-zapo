// @generated wudysoft-api — /api/anime/anime-indo
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/anime-indo","name":"anime-indo","params":["action","query","url"],"required":[],"primary":"query","image":null,"title":"Anime Indo","kind":"data","resp":["data"]};

export default {
  name: "anime-indo",
  aliases: ["anime-animeindo","animeanimeindo"],
  description: "Anime Indo (API anime)",
  example: "anime-indo <query>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
