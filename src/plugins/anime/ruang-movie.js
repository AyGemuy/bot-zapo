// @generated wudysoft-api — /api/anime/ruang-movie (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "anime/ruang-movie",
  name: "ruang-movie",
  params: ["action", "query", "url"],
  required: [],
  actions: ["search", "detail", "download"],
  primary: "query",
  image: null,
  title: "Ruang Movie",
  kind: "data",
  resp: [
    "title",
    "thumbnail",
    "synopsis",
    "rating",
    "episodeLinks",
    "details",
    "episodeDetails",
    "downloadLinks"
  ]
};

export default {
  name: "ruang-movie",
  aliases: ["ruangmovie"],
  description: "Ruang Movie (API anime)",
  example: "ruang-movie <query>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
