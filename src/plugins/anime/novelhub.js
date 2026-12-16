// @generated wudysoft-api — /api/anime/novelhub (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "anime/novelhub",
  name: "novelhub",
  params: ["action"],
  required: ["action"],
  actions: [
    "download",
    "chap_list",
    "chap_detail",
    "novel_detail",
    "group_list",
    "trending",
    "push_list",
    "for_you",
    "search",
    "search_suggest",
    "home_tab",
    "reel"
  ],
  primary: null,
  image: null,
  title: "Novelhub",
  resp: ["action"]
};

export default {
  name: "novelhub",
  aliases: [],
  description: "Novelhub (API anime)",
  example: "novelhub",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
