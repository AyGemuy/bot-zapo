// @generated wudysoft-api — /api/download/facebook
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/facebook","name":"download-facebook","versions":[1,2,3,4,5,6,7,8,9,10],"params":["url"],"required":["url"],"primary":"url","image":null,"title":"Facebook","kind":"image","resp":["img","title","duration","links","success","error","output","message","thumb","result","desc","author"]};

export default {
  name: "download-facebook",
  aliases: ["downloadfacebook"],
  description: "Facebook (API download) · 10 versi",
  example: "download-facebook <url> --v 10",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
