// @generated wudysoft-api — /api/canvas/canvafy/spotify (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"canvas/canvafy/spotify","name":"canvafy-spotify","params":[],"required":[],"primary":null,"image":null,"title":"Canvafy Spotify"};

export default {
  name: "canvafy-spotify",
  aliases: ["canvafyspotify"],
  description: "Canvafy Spotify (API canvas)",
  example: "canvafy-spotify",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
