// @generated wudysoft-api — /api/download/capcut
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/capcut","name":"download-capcut","versions":[1,2,3,4,5,6,7,8],"params":["url","type","query","action","q","count","raw"],"required":[],"actions":["search","suggest","trending","stalk","template","download"],"options":{"action":["search","suggest","trending","stalk","template","download"]},"primary":"url","image":null,"title":"Capcut","kind":"text","resp":["result","error","details","status","comments","message","msg","success","data","action"]};

export default {
  name: "download-capcut",
  aliases: ["downloadcapcut"],
  description: "Capcut (API download) · 8 versi",
  example: "download-capcut <url> --v 8",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
