// @generated wudysoft-api — /api/anime/freenigami (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "anime/freenigami",
  name: "freenigami",
  params: ["action"],
  required: ["action"],
  actions: ["search", "detail", "download"],
  primary: null,
  image: null,
  title: "Freenigami"
};

export default {
  name: "freenigami",
  aliases: [],
  description: "Freenigami (API anime)",
  example: "freenigami",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
