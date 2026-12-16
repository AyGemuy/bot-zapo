// @generated wudysoft-api — /api/film/drachin (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "film/drachin",
  name: "drachin",
  versions: [1],
  params: ["action"],
  required: ["action"],
  actions: [
    "recent",
    "videos",
    "categories",
    "category",
    "detail",
    "search",
    "search_rtl",
    "comments"
  ],
  primary: null,
  image: null,
  title: "Drachin"
};

export default {
  name: "drachin",
  aliases: [],
  description: "Drachin (API film) · 1 versi",
  example: "drachin --v 1",
  category: "Film",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
