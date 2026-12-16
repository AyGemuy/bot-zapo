// @generated wudysoft-api — /api/search/wallpaper/wallpaperflare (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/wallpaper/wallpaperflare",
  name: "wallpaper-wallpaperflare",
  params: ["action"],
  required: ["action"],
  actions: ["search", "detail", "download", "direct", "all-resolutions"],
  primary: null,
  image: null,
  title: "Wallpaper Wallpaperflare"
};

export default {
  name: "wallpaper-wallpaperflare",
  aliases: ["wallpaperwallpaperflare"],
  description: "Wallpaper Wallpaperflare (API search)",
  example: "wallpaper-wallpaperflare",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
