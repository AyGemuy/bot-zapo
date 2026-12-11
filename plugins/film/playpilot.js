// @generated wudysoft-api — /api/film/playpilot (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "film/playpilot",
  name: "playpilot",
  params: ["action"],
  required: ["action"],
  actions: [
    "browse",
    "notifications",
    "trailers",
    "playlists",
    "most_watchlisted",
    "playlist_detail",
    "latest_rated",
    "profiles",
    "boost",
    "search",
    "title_detail",
    "profile"
  ],
  primary: null,
  image: null,
  title: "Playpilot",
  resp: ["success", "action", "timestamp"]
};

export default {
  name: "playpilot",
  aliases: [],
  description: "Playpilot (API film)",
  example: "playpilot",
  category: "Film",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
