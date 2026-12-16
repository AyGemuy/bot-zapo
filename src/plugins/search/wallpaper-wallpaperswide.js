// @generated wudysoft-api — /api/search/wallpaper/wallpaperswide (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/wallpaper/wallpaperswide",
  name: "wallpaper-wallpaperswide",
  params: ["action"],
  required: ["action"],
  actions: ["search", "detail", "download", "direct", "by-category"],
  primary: null,
  image: null,
  title: "Wallpaper Wallpaperswide"
};

export default {
  name: "wallpaper-wallpaperswide",
  aliases: ["wallpaperwallpaperswide"],
  description: "Wallpaper Wallpaperswide (API search)",
  example: "wallpaper-wallpaperswide",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
