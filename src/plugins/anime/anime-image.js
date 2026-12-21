// @generated wudysoft-api — /api/anime/image
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/image","name":"anime-image","params":["anime"],"required":["anime"],"primary":"anime","image":null,"title":"Image","kind":"image"};

export default {
  name: "anime-image",
  aliases: ["animeimage"],
  description: "Image (API anime)",
  example: "anime-image <anime>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
