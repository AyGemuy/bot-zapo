// @generated wudysoft-api — /api/search/apple-music
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/apple-music",
  name: "search-apple-music",
  params: ["action", "query", "url"],
  required: [],
  actions: ["search", "tracks"],
  primary: "query",
  image: null,
  title: "Apple Music",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "search-apple-music",
  aliases: ["searchapplemusic"],
  description: "Apple Music (API search)",
  example: "search-apple-music <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
