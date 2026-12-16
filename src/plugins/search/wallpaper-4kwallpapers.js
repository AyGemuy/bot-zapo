// @generated wudysoft-api — /api/search/wallpaper/4kwallpapers (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/wallpaper/4kwallpapers",
  name: "wallpaper-4kwallpapers",
  params: ["action"],
  required: ["action"],
  actions: [
    "home",
    "popular",
    "featured",
    "random",
    "collections",
    "category",
    "tag",
    "search",
    "detail"
  ],
  primary: null,
  image: null,
  title: "Wallpaper 4kwallpapers",
  resp: ["action"]
};

export default {
  name: "wallpaper-4kwallpapers",
  aliases: ["wallpaper4kwallpapers"],
  description: "Wallpaper 4kwallpapers (API search)",
  example: "wallpaper-4kwallpapers",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
