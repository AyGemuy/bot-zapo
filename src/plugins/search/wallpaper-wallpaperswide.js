// @generated wudysoft-api — /api/search/wallpaper/wallpapers-wide (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/wallpaper/wallpapers-wide","name":"wallpaper-wallpaperswide","params":["action","query","url","category"],"required":["action"],"actions":["search","detail","download","direct","by-category"],"primary":"query","image":null,"title":"Wallpaper Wallpapers Wide"};

export default {
  name: "wallpaper-wallpaperswide",
  aliases: ["wallpaperwallpaperswide","wallpaper-wallpapers-wide"],
  description: "Wallpaper Wallpapers Wide (API search)",
  example: "wallpaper-wallpaperswide <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
