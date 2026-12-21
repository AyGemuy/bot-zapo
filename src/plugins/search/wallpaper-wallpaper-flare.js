// @generated wudysoft-api — /api/search/wallpaper/wallpaper-flare (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/wallpaper/wallpaper-flare","name":"wallpaper-wallpaper-flare","params":["action","query","url"],"required":["action"],"actions":["search","detail","download","direct","all-resolutions"],"options":{"action":["search","detail","download","direct","all-resolutions"]},"primary":"query","image":null,"title":"Wallpaper Wallpaper Flare"};

export default {
  name: "wallpaper-wallpaper-flare",
  aliases: ["wallpaperwallpaperflare"],
  description: "Wallpaper Wallpaper Flare (API search)",
  example: "wallpaper-wallpaper-flare <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
