// @generated wudysoft-api — /api/search/wallpaper/hdqwalls (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/wallpaper/hdqwalls",
  name: "wallpaper-hdqwalls",
  params: ["action"],
  required: ["action"],
  actions: [
    "home",
    "latest",
    "upcoming",
    "random",
    "popular",
    "category",
    "tag",
    "resolution",
    "search",
    "detail",
    "meta"
  ],
  primary: null,
  image: null,
  title: "Wallpaper Hdqwalls",
  resp: ["action"]
};

export default {
  name: "wallpaper-hdqwalls",
  aliases: ["wallpaperhdqwalls"],
  description: "Wallpaper Hdqwalls (API search)",
  example: "wallpaper-hdqwalls",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
