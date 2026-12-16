// @generated wudysoft-api — /api/anime/animexin
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "anime/animexin",
  name: "animexin",
  params: ["action", "keyword", "url"],
  required: [],
  actions: ["search", "detail", "update"],
  primary: "url",
  image: null,
  title: "Animexin",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "animexin",
  aliases: [],
  description: "Animexin (API anime)",
  example: "animexin <url>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
