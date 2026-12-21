// @generated wudysoft-api — /api/search/wallpaper/4k-wallpapers (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/wallpaper/4k-wallpapers","name":"wallpaper-4k-wallpapers","params":["action"],"required":["action"],"primary":null,"image":null,"title":"Wallpaper 4k Wallpapers","resp":["action"]};

export default {
  name: "wallpaper-4k-wallpapers",
  aliases: ["wallpaper4kwallpapers"],
  description: "Wallpaper 4k Wallpapers (API search)",
  example: "wallpaper-4k-wallpapers",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
