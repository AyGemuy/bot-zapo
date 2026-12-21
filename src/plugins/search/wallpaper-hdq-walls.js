// @generated wudysoft-api — /api/search/wallpaper/hdq-walls (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/wallpaper/hdq-walls","name":"wallpaper-hdq-walls","params":["action"],"required":["action"],"primary":null,"image":null,"title":"Wallpaper Hdq Walls","resp":["action"]};

export default {
  name: "wallpaper-hdq-walls",
  aliases: ["wallpaperhdqwalls"],
  description: "Wallpaper Hdq Walls (API search)",
  example: "wallpaper-hdq-walls",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
