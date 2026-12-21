// @generated wudysoft-api — /api/download/sticker-cloud (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/sticker-cloud","name":"download-stickercloud","params":["url","type"],"required":[],"primary":"url","image":null,"title":"Sticker Cloud"};

export default {
  name: "download-stickercloud",
  aliases: ["downloadstickercloud","sticker-cloud"],
  description: "Sticker Cloud (API download)",
  example: "download-stickercloud <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
