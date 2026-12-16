// @generated wudysoft-api — /api/random/wallpaper/uhd
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "random/wallpaper/uhd",
  name: "wallpaper-uhd",
  params: ["action", "query", "url"],
  required: [],
  primary: "query",
  image: null,
  title: "Wallpaper Uhd",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "wallpaper-uhd",
  aliases: ["wallpaperuhd"],
  description: "Wallpaper Uhd (API random)",
  example: "wallpaper-uhd <query>",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
