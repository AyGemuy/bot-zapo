// @generated wudysoft-api — /api/download/youtube/meta (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/youtube/meta","name":"youtube-meta","versions":[1,2],"params":["url"],"required":["url"],"primary":"url","image":null,"title":"Youtube Meta","resp":["status","error","code"]};

export default {
  name: "youtube-meta",
  aliases: ["youtubemeta"],
  description: "Youtube Meta (API download) · 2 versi",
  example: "youtube-meta <url> --v 2",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
