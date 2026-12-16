// @generated wudysoft-api — /api/random/wallpaper/anime
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "random/wallpaper/anime",
  name: "wallpaper-anime",
  params: ["source", "query", "resolution", "game", "postType", "live2d", "page", "type", "aiArt"],
  required: [],
  primary: "query",
  image: null,
  title: "Wallpaper Anime",
  kind: "data",
  resp: ["success", "data"]
};

export default {
  name: "wallpaper-anime",
  aliases: ["wallpaperanime"],
  description: "Wallpaper Anime (API random)",
  example: "wallpaper-anime <query>",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
