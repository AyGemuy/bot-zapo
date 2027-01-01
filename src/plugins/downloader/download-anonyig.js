// @generated wudysoft-api — /api/download/anonyig
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/anonyig","name":"download-anonyig","params":["url"],"required":["url"],"primary":"url","image":null,"title":"Anonyig","kind":"data","resp":["success","error","output"]};

export default {
  name: "download-anonyig",
  aliases: ["downloadanonyig"],
  description: "Anonyig (API download)",
  example: "download-anonyig <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
