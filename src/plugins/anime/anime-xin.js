// @generated wudysoft-api — /api/anime/anime-xin
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/anime-xin","name":"anime-xin","params":["action","keyword","url"],"required":[],"actions":["search","detail","update"],"options":{"action":["search","detail","update"]},"primary":"url","image":null,"title":"Anime Xin","kind":"data","resp":["result"]};

export default {
  name: "anime-xin",
  aliases: ["animexin"],
  description: "Anime Xin (API anime)",
  example: "anime-xin <url>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
