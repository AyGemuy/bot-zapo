// @generated wudysoft-api — /api/search/wallpaper/hdwallpapers (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/wallpaper/hdwallpapers",
  name: "wallpaper-hdwallpapers",
  params: ["action"],
  required: ["action"],
  actions: ["search", "latest", "detail", "download", "categories"],
  primary: null,
  image: null,
  title: "Wallpaper Hdwallpapers"
};

export default {
  name: "wallpaper-hdwallpapers",
  aliases: ["wallpaperhdwallpapers"],
  description: "Wallpaper Hdwallpapers (API search)",
  example: "wallpaper-hdwallpapers",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
