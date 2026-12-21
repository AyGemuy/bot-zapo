// @generated wudysoft-api — /api/search/wallpaper/hd-wallpapers (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/wallpaper/hd-wallpapers","name":"wallpaper-hd-wallpapers","params":["action","query","url"],"required":["action"],"actions":["search","latest","detail","download","categories"],"options":{"action":["search","latest","detail","download","categories"]},"primary":"query","image":null,"title":"Wallpaper Hd Wallpapers"};

export default {
  name: "wallpaper-hd-wallpapers",
  aliases: ["wallpaperhdwallpapers"],
  description: "Wallpaper Hd Wallpapers (API search)",
  example: "wallpaper-hd-wallpapers <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
