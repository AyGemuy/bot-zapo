// @generated wudysoft-api — /api/download/gdplayer (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "download/gdplayer",
  name: "gdplayer",
  params: ["url"],
  required: ["url"],
  primary: "url",
  image: null,
  title: "Gdplayer"
};

export default {
  name: "gdplayer",
  aliases: [],
  description: "Gdplayer (API download)",
  example: "gdplayer <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
