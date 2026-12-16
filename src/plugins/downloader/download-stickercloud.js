// @generated wudysoft-api — /api/download/stickercloud (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "download/stickercloud",
  name: "download-stickercloud",
  params: ["url", "type"],
  required: [],
  primary: "url",
  image: null,
  title: "Stickercloud"
};

export default {
  name: "download-stickercloud",
  aliases: ["downloadstickercloud"],
  description: "Stickercloud (API download)",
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
