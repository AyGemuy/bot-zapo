// @generated wudysoft-api — /api/search/wallpaper/besthdwallpaper (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/wallpaper/besthdwallpaper",
  name: "wallpaper-besthdwallpaper",
  params: ["action"],
  required: ["action"],
  actions: ["home", "search", "detail"],
  primary: null,
  image: null,
  title: "Wallpaper Besthdwallpaper",
  resp: ["action"]
};

export default {
  name: "wallpaper-besthdwallpaper",
  aliases: ["wallpaperbesthdwallpaper"],
  description: "Wallpaper Besthdwallpaper (API search)",
  example: "wallpaper-besthdwallpaper",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
