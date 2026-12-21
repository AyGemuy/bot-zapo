// @generated wudysoft-api — /api/search/wallpaper/wallpaper-flare (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/wallpaper/wallpaper-flare","name":"wallpaper-wallpaperflare","params":["action","query","url"],"required":["action"],"actions":["search","detail","download","direct","all-resolutions"],"primary":"query","image":null,"title":"Wallpaper Wallpaper Flare"};

export default {
  name: "wallpaper-wallpaperflare",
  aliases: ["wallpaperwallpaperflare","wallpaper-wallpaper-flare"],
  description: "Wallpaper Wallpaper Flare (API search)",
  example: "wallpaper-wallpaperflare <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
