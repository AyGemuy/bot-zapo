// @generated wudysoft-api — /api/search/wallpaper/hd-wallpapers (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/wallpaper/hd-wallpapers","name":"wallpaper-hdwallpapers","params":["action","query","url"],"required":["action"],"actions":["search","latest","detail","download","categories"],"primary":"query","image":null,"title":"Wallpaper Hd Wallpapers"};

export default {
  name: "wallpaper-hdwallpapers",
  aliases: ["wallpaperhdwallpapers","wallpaper-hd-wallpapers"],
  description: "Wallpaper Hd Wallpapers (API search)",
  example: "wallpaper-hdwallpapers <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
