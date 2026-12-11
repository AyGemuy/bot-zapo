// @generated wudysoft-api — /api/random/wallpaper/lumina (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "random/wallpaper/lumina",
  name: "wallpaper-lumina",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Wallpaper Lumina",
  resp: ["currentPage", "wallpapers"]
};

export default {
  name: "wallpaper-lumina",
  aliases: ["wallpaperlumina"],
  description: "Wallpaper Lumina (API random)",
  example: "wallpaper-lumina",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
