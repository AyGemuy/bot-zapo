// @generated wudysoft-api — /api/download/youtube/mp3dl (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/youtube/mp3dl","name":"youtube-mp3dl","params":["url"],"required":["url"],"primary":"url","image":null,"title":"Youtube Mp3dl"};

export default {
  name: "youtube-mp3dl",
  aliases: ["youtubemp3dl"],
  description: "Youtube Mp3dl (API download)",
  example: "youtube-mp3dl <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
