// @generated wudysoft-api — /api/download/tiktok
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/tiktok","name":"download-tiktok","versions":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30],"params":["url","version","input","link","type"],"required":[],"primary":"url","image":null,"title":"Tiktok","kind":"image","resp":["success","result","data","videoData","apiData","error","status","message","details","info","links","id"]};

export default {
  name: "download-tiktok",
  aliases: ["downloadtiktok"],
  description: "Tiktok (API download) · 30 versi",
  example: "download-tiktok <url> --v 30",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
