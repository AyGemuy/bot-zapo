// @generated wudysoft-api — /api/search/wallpaper/jndwalls
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/wallpaper/jndwalls",
  name: "wallpaper-jndwalls",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Wallpaper Jndwalls",
  kind: "text",
  resp: ["status", "error_type", "result", "message"]
};

export default {
  name: "wallpaper-jndwalls",
  aliases: ["wallpaperjndwalls"],
  description: "Wallpaper Jndwalls (API search)",
  example: "wallpaper-jndwalls",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
