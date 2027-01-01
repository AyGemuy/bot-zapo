// @generated wudysoft-api — /api/download/sfile
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/sfile","name":"download-sfile","versions":[1,2],"params":["url"],"required":["url"],"primary":"url","image":null,"title":"Sfile","kind":"data","resp":["result","trending","dlLink"]};

export default {
  name: "download-sfile",
  aliases: ["downloadsfile"],
  description: "Sfile (API download) · 2 versi",
  example: "download-sfile <url> --v 2",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
