// @generated wudysoft-api — /api/anime/anilist (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "anime/anilist",
  name: "anilist",
  params: ["action", "query", "url"],
  required: ["action"],
  actions: ["populer", "search", "detail"],
  primary: "query",
  image: null,
  title: "Anilist",
  kind: "text",
  resp: [
    "trending",
    "populer",
    "upcoming",
    "top",
    "title",
    "description",
    "cover",
    "details",
    "genres"
  ]
};

export default {
  name: "anilist",
  aliases: [],
  description: "Anilist (API anime)",
  example: "anilist <query>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
