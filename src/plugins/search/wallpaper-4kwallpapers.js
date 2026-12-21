// @generated wudysoft-api — /api/search/wallpaper/4k-wallpapers (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/wallpaper/4k-wallpapers","name":"wallpaper-4kwallpapers","params":["action","page","slug","category","tag","query","q","keyword","url","link"],"required":[],"actions":["home","popular","featured","random","collections","category","tag","search","detail"],"primary":"query","image":null,"title":"Wallpaper 4k Wallpapers","resp":["action"]};

export default {
  name: "wallpaper-4kwallpapers",
  aliases: ["wallpaper4kwallpapers","wallpaper-4k-wallpapers"],
  description: "Wallpaper 4k Wallpapers (API search)",
  example: "wallpaper-4kwallpapers <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
