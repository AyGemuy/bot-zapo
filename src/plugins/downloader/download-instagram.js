// @generated wudysoft-api — /api/download/instagram
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/instagram","name":"download-instagram","versions":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39],"params":["url","prefix","urlInstagram","type"],"required":[],"primary":"url","image":null,"title":"Instagram","kind":"text","resp":["result","ok","msg","data","success","source","error","media","rawResponse","status","time","id"]};

export default {
  name: "download-instagram",
  aliases: ["downloadinstagram"],
  description: "Instagram (API download) · 39 versi",
  example: "download-instagram <url> --v 39",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
