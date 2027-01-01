// @generated wudysoft-api — /api/download/picuki
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/picuki","name":"download-picuki","params":["url"],"required":["url"],"primary":"url","image":null,"title":"Picuki","kind":"data","resp":["success","error","output"]};

export default {
  name: "download-picuki",
  aliases: ["downloadpicuki"],
  description: "Picuki (API download)",
  example: "download-picuki <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
