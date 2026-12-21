// @generated wudysoft-api — /api/anime/anime-xin
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/anime-xin","name":"animexin","params":["action","keyword","url"],"required":[],"actions":["search","detail","update"],"primary":"url","image":null,"title":"Anime Xin","kind":"data","resp":["result"]};

export default {
  name: "animexin",
  aliases: ["anime-xin"],
  description: "Anime Xin (API anime)",
  example: "animexin <url>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
