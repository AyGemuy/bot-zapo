// @generated wudysoft-api — /api/download/youtube/ampx
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/youtube/ampx","name":"youtube-ampx","params":["url"],"required":["url"],"primary":"url","image":null,"title":"Youtube Ampx","kind":"data","resp":["status","result"]};

export default {
  name: "youtube-ampx",
  aliases: ["youtubeampx"],
  description: "Youtube Ampx (API download)",
  example: "youtube-ampx <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
