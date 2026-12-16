// @generated wudysoft-api — /api/anime/animesu
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "anime/animesu",
  name: "animesu",
  params: ["action", "query", "url"],
  required: [],
  actions: ["search", "detail", "download"],
  primary: "query",
  image: null,
  title: "Animesu",
  kind: "image",
  resp: [
    "title",
    "image",
    "releaseSeason",
    "rating",
    "credit",
    "encode",
    "genres",
    "synopsis",
    "episodes",
    "trailer",
    "info",
    "downloads"
  ]
};

export default {
  name: "animesu",
  aliases: [],
  description: "Animesu (API anime)",
  example: "animesu <query>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
