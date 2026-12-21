// @generated wudysoft-api — /api/download/douyin (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/douyin","name":"download-douyin","versions":[1],"v":{"1":{"params":["url"],"required":["url"],"resp":["status","videoTitle","thumbnailUrl","downloadLinks"]}},"params":["url"],"required":["url"],"primary":"url","image":null,"title":"Douyin","resp":["status","videoTitle","thumbnailUrl","downloadLinks"]};

export default {
  name: "download-douyin",
  aliases: ["downloaddouyin"],
  description: "Douyin (API download) · 1 versi",
  example: "download-douyin <url> --v 1",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
