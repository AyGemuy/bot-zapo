// @generated wudysoft-api — /api/info/yt-monetizer (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"info/yt-monetizer","name":"yt-monetizer","versions":[1],"v":{"1":{"params":["url"],"required":["url"]}},"params":["url"],"required":["url"],"primary":"url","image":null,"title":"Yt Monetizer"};

export default {
  name: "yt-monetizer",
  aliases: ["ytmonetizer"],
  description: "Yt Monetizer (API info) · 1 versi",
  example: "yt-monetizer <url> --v 1",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
