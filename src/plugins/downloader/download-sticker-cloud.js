// @generated wudysoft-api — /api/download/sticker-cloud (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/sticker-cloud","name":"download-sticker-cloud","params":["url","type"],"required":[],"primary":"url","image":null,"title":"Sticker Cloud"};

export default {
  name: "download-sticker-cloud",
  aliases: ["downloadstickercloud"],
  description: "Sticker Cloud (API download)",
  example: "download-sticker-cloud <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
