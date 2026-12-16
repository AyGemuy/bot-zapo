// @generated wudysoft-api — /api/download/cobalt (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "download/cobalt",
  name: "cobalt",
  params: ["url"],
  required: ["url"],
  primary: "url",
  image: null,
  title: "Cobalt"
};

export default {
  name: "cobalt",
  aliases: [],
  description: "Cobalt (API download)",
  example: "cobalt <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
