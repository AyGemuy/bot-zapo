// @generated wudysoft-api — /api/search/wallpaper/best-hd-wallpaper (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/wallpaper/best-hd-wallpaper","name":"wallpaper-best-hd-wallpaper","params":["action","type","page","query","q","title","sort_by","sortby","color","license","url","slug"],"required":["action"],"actions":["home","search","detail"],"options":{"action":["home","search","detail"]},"primary":"query","image":null,"title":"Wallpaper Best Hd Wallpaper","resp":["action"]};

export default {
  name: "wallpaper-best-hd-wallpaper",
  aliases: ["wallpaperbesthdwallpaper"],
  description: "Wallpaper Best Hd Wallpaper (API search)",
  example: "wallpaper-best-hd-wallpaper <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
