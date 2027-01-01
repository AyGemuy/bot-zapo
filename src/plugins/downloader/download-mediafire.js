// @generated wudysoft-api — /api/download/mediafire
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/mediafire","name":"download-mediafire","versions":[1,2,3,4],"params":["url"],"required":["url"],"primary":"url","image":null,"title":"Mediafire","kind":"data","resp":["fileName","downloadLink","fileSize","meta","status","error","result"]};

export default {
  name: "download-mediafire",
  aliases: ["downloadmediafire"],
  description: "Mediafire (API download) · 4 versi",
  example: "download-mediafire <url> --v 4",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
