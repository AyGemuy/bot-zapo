// @generated wudysoft-api — /api/download/ucweb
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/ucweb","name":"download-ucweb","params":["url"],"required":["url"],"primary":"url","image":null,"title":"Ucweb","kind":"text","resp":["status","mode","share","file","video_info","download","available","recursive","summary","files","message"]};

export default {
  name: "download-ucweb",
  aliases: ["downloaducweb"],
  description: "Ucweb (API download)",
  example: "download-ucweb <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
