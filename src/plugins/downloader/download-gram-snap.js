// @generated wudysoft-api — /api/download/gram-snap
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/gram-snap","name":"download-gram-snap","params":["url"],"required":["url"],"primary":"url","image":null,"title":"Gram Snap","kind":"data","resp":["success","error","output"]};

export default {
  name: "download-gram-snap",
  aliases: ["downloadgramsnap"],
  description: "Gram Snap (API download)",
  example: "download-gram-snap <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
