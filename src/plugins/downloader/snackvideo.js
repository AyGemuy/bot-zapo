// @generated wudysoft-api — /api/download/snack-video
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/snack-video","name":"snackvideo","versions":[1,2,3,4,5],"v":{"1":{"params":["url"],"required":["url"],"kind":"audio","resp":["success","source","metadata","author","media","audio","stats","navigation","error"]},"2":{"params":["url"],"required":["url"],"kind":"text","resp":["thumbnail","description","result"]},"3":{"params":["url"],"required":["url"],"kind":"data","resp":["result"]},"4":{"params":["url"],"required":["url"],"kind":"image","resp":["video","image","result","error","url","statusCode"]},"5":{"params":["url"],"required":["url"],"kind":"data","resp":["title","thumbnail","likes","views","comments","duration","result"]}},"params":["url"],"required":["url"],"primary":"url","image":null,"title":"Snack Video","kind":"data","resp":["title","thumbnail","likes","views","comments","duration","result"]};

export default {
  name: "snackvideo",
  aliases: ["snack-video"],
  description: "Snack Video (API download) · 5 versi",
  example: "snackvideo <url> --v 5",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
