// @generated wudysoft-api — /api/random/wallpaper
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"random/wallpaper","name":"random-wallpaper","params":[],"required":[],"method":"get","primary":null,"image":null,"title":"Wallpaper","kind":"image"};

export default {
  name: "random-wallpaper",
  aliases: ["randomwallpaper"],
  description: "Wallpaper (API random)",
  example: "random-wallpaper",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
