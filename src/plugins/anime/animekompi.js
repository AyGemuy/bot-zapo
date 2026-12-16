// @generated wudysoft-api — /api/anime/animekompi (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "anime/animekompi",
  name: "animekompi",
  versions: [1, 2],
  params: ["action"],
  required: ["action"],
  actions: ["search", "detail", "download", "home"],
  primary: null,
  image: null,
  title: "Animekompi",
  resp: ["action"]
};

export default {
  name: "animekompi",
  aliases: [],
  description: "Animekompi (API anime) · 2 versi",
  example: "animekompi --v 2",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
