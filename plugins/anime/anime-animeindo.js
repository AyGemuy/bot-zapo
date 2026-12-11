// @generated wudysoft-api — /api/anime/animeindo
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "anime/animeindo",
  name: "anime-animeindo",
  params: ["action", "query", "url"],
  required: [],
  actions: ["latest", "search", "detail", "download"],
  primary: "query",
  image: null,
  title: "Animeindo",
  kind: "data",
  resp: ["data"]
};

export default {
  name: "anime-animeindo",
  aliases: ["animeanimeindo"],
  description: "Animeindo (API anime)",
  example: "anime-animeindo <query>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
