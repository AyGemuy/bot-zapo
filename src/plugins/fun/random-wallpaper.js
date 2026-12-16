// @generated wudysoft-api — /api/random/wallpaper (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "random/wallpaper",
  name: "random-wallpaper",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Wallpaper"
};

export default {
  name: "random-wallpaper",
  aliases: ["randomwallpaper"],
  description: "Wallpaper (API random)",
  example: "random-wallpaper",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
