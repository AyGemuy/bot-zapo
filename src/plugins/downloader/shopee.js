// @generated wudysoft-api — /api/download/shopee (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "download/shopee",
  name: "shopee",
  params: ["url"],
  required: ["url"],
  primary: "url",
  image: null,
  title: "Shopee"
};

export default {
  name: "shopee",
  aliases: [],
  description: "Shopee (API download)",
  example: "shopee <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
