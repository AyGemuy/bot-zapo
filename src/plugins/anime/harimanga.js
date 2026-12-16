// @generated wudysoft-api — /api/anime/harimanga
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "anime/harimanga",
  name: "harimanga",
  params: ["action", "query", "url"],
  required: [],
  actions: ["latest", "search", "detail", "chapters"],
  primary: "query",
  image: null,
  title: "Harimanga",
  kind: "data",
  resp: ["success", "data"]
};

export default {
  name: "harimanga",
  aliases: [],
  description: "Harimanga (API anime)",
  example: "harimanga <query>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
