// @generated wudysoft-api — /api/film/dramashorts (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "film/dramashorts",
  name: "dramashorts",
  params: ["action"],
  required: ["action"],
  actions: [
    "auth",
    "home",
    "discover",
    "shorts",
    "continue",
    "tags",
    "trending",
    "search",
    "detail",
    "episodes",
    "recommended",
    "stream",
    "profile",
    "gift_config",
    "gift_checkin"
  ],
  primary: null,
  image: null,
  title: "Dramashorts"
};

export default {
  name: "dramashorts",
  aliases: [],
  description: "Dramashorts (API film)",
  example: "dramashorts",
  category: "Film",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
