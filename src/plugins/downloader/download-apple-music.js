// @generated wudysoft-api — /api/download/apple-music (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "download/apple-music",
  name: "download-apple-music",
  versions: [1],
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Apple Music"
};

export default {
  name: "download-apple-music",
  aliases: ["downloadapplemusic"],
  description: "Apple Music (API download) · 1 versi",
  example: "download-apple-music <prompt> --v 1",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
