// @generated wudysoft-api — /api/anime/kurama (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "anime/kurama",
  name: "kurama",
  versions: [1],
  params: ["action", "host"],
  required: ["action"],
  actions: ["home", "schedule", "ongoing", "finished", "movie", "search", "detail", "download"],
  primary: null,
  image: null,
  title: "Kurama"
};

export default {
  name: "kurama",
  aliases: [],
  description: "Kurama (API anime) · 1 versi",
  example: "kurama --v 1",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
