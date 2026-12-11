// @generated wudysoft-api — /api/download/publer (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "download/publer",
  name: "publer",
  params: ["url"],
  required: ["url"],
  primary: "url",
  image: null,
  title: "Publer"
};

export default {
  name: "publer",
  aliases: [],
  description: "Publer (API download)",
  example: "publer <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
