// @generated wudysoft-api — /api/anime/voratoon (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "anime/voratoon",
  name: "voratoon",
  params: ["action"],
  required: ["action"],
  actions: [
    "series",
    "search",
    "detail",
    "seriesById",
    "banners",
    "presets",
    "animeAdaptations",
    "bestManga",
    "bestManhua",
    "bestManhwa",
    "mostBookmarked",
    "mostRead",
    "recommendations",
    "trending",
    "popular",
    "popularGenre",
    "genres",
    "genre",
    "chapters",
    "chapter",
    "chapterById",
    "comments",
    "announcements"
  ],
  primary: null,
  image: null,
  title: "Voratoon",
  resp: ["action"]
};

export default {
  name: "voratoon",
  aliases: [],
  description: "Voratoon (API anime)",
  example: "voratoon",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
