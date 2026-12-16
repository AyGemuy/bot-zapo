// @generated wudysoft-api — /api/download/doods (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "download/doods",
  name: "doods",
  params: ["url"],
  required: ["url"],
  primary: "url",
  image: null,
  title: "Doods",
  resp: ["success", "error", "details"]
};

export default {
  name: "doods",
  aliases: [],
  description: "Doods (API download)",
  example: "doods <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
