// @generated wudysoft-api — /api/download/gdrive
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/gdrive","name":"gdrive","versions":[0,1],"v":{"0":{"params":["url"],"required":["url"],"kind":"text","resp":["success","data","timestamp","error","message","fallback"]},"1":{"params":["url"],"required":["url"],"kind":"data","resp":["type","details","contents","downloadUrl","directDownload"]}},"params":["url"],"required":["url"],"primary":"url","image":null,"title":"Gdrive","kind":"data","resp":["type","details","contents","downloadUrl","directDownload"]};

export default {
  name: "gdrive",
  aliases: [],
  description: "Gdrive (API download) · 2 versi",
  example: "gdrive <url> --v 1",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
