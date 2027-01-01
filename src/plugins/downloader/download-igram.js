// @generated wudysoft-api — /api/download/igram
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/igram","name":"download-igram","params":["url"],"required":["url"],"primary":"url","image":null,"title":"Igram","kind":"data","resp":["success","error","output"]};

export default {
  name: "download-igram",
  aliases: ["downloadigram"],
  description: "Igram (API download)",
  example: "download-igram <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
