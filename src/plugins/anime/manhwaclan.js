// @generated wudysoft-api — /api/anime/manhwaclan (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "anime/manhwaclan",
  name: "manhwaclan",
  params: ["action", "genre", "query", "url"],
  required: [],
  actions: [
    "search",
    "trending",
    "latest",
    "rating",
    "mostViews",
    "alphabet",
    "new",
    "genre",
    "details"
  ],
  primary: "query",
  image: null,
  title: "Manhwaclan"
};

export default {
  name: "manhwaclan",
  aliases: [],
  description: "Manhwaclan (API anime)",
  example: "manhwaclan <query>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
