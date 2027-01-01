// @generated wudysoft-api — /api/download/mega
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/mega","name":"download-mega","versions":[1,2],"params":["url"],"required":["url"],"primary":"url","image":null,"title":"Mega","kind":"data","resp":["fileId","fileName","fileSize","fileSizeBytes","mimeType","downloadUrl","downloadUrlValid","contentLength","timestamp","region","timezone","base64"]};

export default {
  name: "download-mega",
  aliases: ["downloadmega"],
  description: "Mega (API download) · 2 versi",
  example: "download-mega <url> --v 2",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
