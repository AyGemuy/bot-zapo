// @generated wudysoft-api — /api/download/gd-player (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/gd-player","name":"gd-player","params":["url"],"required":["url"],"primary":"url","image":null,"title":"Gd Player"};

export default {
  name: "gd-player",
  aliases: ["gdplayer"],
  description: "Gd Player (API download)",
  example: "gd-player <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
