// @generated wudysoft-api — /api/search/wallpaper/jnd-walls
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/wallpaper/jnd-walls","name":"wallpaper-jnd-walls","params":[],"required":[],"primary":null,"image":null,"title":"Wallpaper Jnd Walls","kind":"text","resp":["status","error_type","result","message"]};

export default {
  name: "wallpaper-jnd-walls",
  aliases: ["wallpaperjndwalls"],
  description: "Wallpaper Jnd Walls (API search)",
  example: "wallpaper-jnd-walls",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
