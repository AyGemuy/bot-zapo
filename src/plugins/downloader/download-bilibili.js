// @generated wudysoft-api — /api/download/bilibili
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/bilibili","name":"download-bilibili","versions":[1,2,3],"v":{"1":{"params":["url"],"required":["url"],"kind":"image","resp":["success","error","platform","title","duration","images","parts","video","audio","originVideo","metadata"]},"2":{"params":["url"],"required":["url"],"kind":"text","resp":["status","message","available","result","media","title","locate","description","type","cover","views","like"]},"3":{"params":["url","action","query","quality"],"required":["action"],"actions":["download","search","getVideo"],"kind":"video","resp":["result"]}},"params":["url","action","query","quality"],"required":["action"],"actions":["download","search","getVideo"],"primary":"query","image":null,"title":"Bilibili","kind":"video","resp":["result"]};

export default {
  name: "download-bilibili",
  aliases: ["downloadbilibili"],
  description: "Bilibili (API download) · 3 versi",
  example: "download-bilibili <query> --v 3",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
