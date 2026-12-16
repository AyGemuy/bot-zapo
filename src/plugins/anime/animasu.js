// @generated wudysoft-api — /api/anime/animasu
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "anime/animasu",
  name: "animasu",
  params: ["action", "query", "url"],
  required: [],
  actions: ["search", "detail", "download"],
  primary: "query",
  image: null,
  title: "Animasu",
  kind: "image",
  resp: [
    "status",
    "result",
    "title",
    "altTitle",
    "description",
    "synopsis",
    "genres",
    "release",
    "type",
    "duration",
    "studio",
    "rating"
  ]
};

export default {
  name: "animasu",
  aliases: [],
  description: "Animasu (API anime)",
  example: "animasu <query>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
