// @generated wudysoft-api — /api/film/dramabox (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "film/dramabox",
  name: "film-dramabox",
  versions: [1, 2],
  params: ["action"],
  required: [],
  actions: [
    "bootstrap",
    "theater",
    "recommend",
    "search",
    "search_idx",
    "chapters",
    "detail",
    "batch_dl",
    "browse",
    "book_detail_v2",
    "categories",
    "get_token",
    "latest",
    "trending",
    "search_v2",
    "stream",
    "download"
  ],
  primary: null,
  image: null,
  title: "Dramabox"
};

export default {
  name: "film-dramabox",
  aliases: ["filmdramabox"],
  description: "Dramabox (API film) · 2 versi",
  example: "film-dramabox --v 2",
  category: "Film",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
