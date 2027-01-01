// @generated wudysoft-api — /api/download/twitter
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/twitter","name":"download-twitter","versions":[1,2,3,4,5,6,7,8,9,10],"params":["url"],"required":["url"],"primary":"url","image":null,"title":"Twitter","kind":"text","resp":["status","source","twitterId","results","message","total","result","thumbnail","metadata","data"]};

export default {
  name: "download-twitter",
  aliases: ["downloadtwitter"],
  description: "Twitter (API download) · 10 versi",
  example: "download-twitter <url> --v 10",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
