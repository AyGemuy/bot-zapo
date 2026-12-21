// @generated wudysoft-api — /api/search/wallpaper/hdq-walls (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/wallpaper/hdq-walls","name":"wallpaper-hdqwalls","params":["action","page","slug","category","tag","resolution","query","q","keyword","sort","url","link"],"required":[],"actions":["home","latest","upcoming","random","popular","category","tag","resolution","search","detail","meta"],"primary":"query","image":null,"title":"Wallpaper Hdq Walls","resp":["action"]};

export default {
  name: "wallpaper-hdqwalls",
  aliases: ["wallpaperhdqwalls","wallpaper-hdq-walls"],
  description: "Wallpaper Hdq Walls (API search)",
  example: "wallpaper-hdqwalls <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
