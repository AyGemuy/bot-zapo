// @generated wudysoft-api — /api/download/youtube/ssvid (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/youtube/ssvid","name":"youtube-ssvid","params":["query"],"required":["query"],"primary":"query","image":null,"title":"Youtube Ssvid"};

export default {
  name: "youtube-ssvid",
  aliases: ["youtubessvid"],
  description: "Youtube Ssvid (API download)",
  example: "youtube-ssvid <query>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
