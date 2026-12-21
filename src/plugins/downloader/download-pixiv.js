// @generated wudysoft-api — /api/download/pixiv (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/pixiv","name":"download-pixiv","versions":[1],"v":{"1":{"params":["url"],"required":["url"]}},"params":["url"],"required":["url"],"primary":"url","image":null,"title":"Pixiv"};

export default {
  name: "download-pixiv",
  aliases: ["downloadpixiv"],
  description: "Pixiv (API download) · 1 versi",
  example: "download-pixiv <url> --v 1",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
