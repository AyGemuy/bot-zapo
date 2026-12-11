// @generated wudysoft-api — /api/search/musixmatch (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/musixmatch",
  name: "musixmatch",
  params: ["action"],
  required: ["action"],
  primary: null,
  image: null,
  title: "Musixmatch"
};

export default {
  name: "musixmatch",
  aliases: [],
  description: "Musixmatch (API search)",
  example: "musixmatch",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
