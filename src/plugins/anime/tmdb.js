// @generated wudysoft-api — /api/anime/tmdb
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "anime/tmdb",
  name: "tmdb",
  params: ["action"],
  required: ["action"],
  actions: ["search", "home", "discover", "trending", "detail", "stream"],
  primary: null,
  image: null,
  title: "Tmdb",
  kind: "data",
  resp: ["status", "action", "result"]
};

export default {
  name: "tmdb",
  aliases: [],
  description: "Tmdb (API anime)",
  example: "tmdb",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
