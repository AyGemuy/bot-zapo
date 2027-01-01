// @generated wudysoft-api — /api/download/terabox
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/terabox","name":"download-terabox","versions":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24],"params":["url","pwd","num","alt","action"],"required":[],"actions":["login","verify_login","info","links","hls","download"],"options":{"targetAction":["login","verify_login","info","links","hls","download"]},"primary":"url","image":null,"title":"Terabox","kind":"text","resp":["status","total_files","list","error","success","short_link","total_items","items","ok","msg","result","action"]};

export default {
  name: "download-terabox",
  aliases: ["downloadterabox"],
  description: "Terabox (API download) · 24 versi",
  example: "download-terabox <url> --v 24",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
