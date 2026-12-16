// @generated wudysoft-api — /api/search/wallpaper/pixabay
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/wallpaper/pixabay",
  name: "wallpaper-pixabay",
  params: ["query"],
  required: ["query"],
  primary: "query",
  image: null,
  title: "Wallpaper Pixabay",
  kind: "data",
  resp: ["status", "msg", "result"]
};

export default {
  name: "wallpaper-pixabay",
  aliases: ["wallpaperpixabay"],
  description: "Wallpaper Pixabay (API search)",
  example: "wallpaper-pixabay <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
