// @generated wudysoft-api — /api/download/youtube/flydl (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/youtube/flydl","name":"youtube-flydl","params":["url"],"required":["url"],"primary":"url","image":null,"title":"Youtube Flydl","resp":["media","info"]};

export default {
  name: "youtube-flydl",
  aliases: ["youtubeflydl"],
  description: "Youtube Flydl (API download)",
  example: "youtube-flydl <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
