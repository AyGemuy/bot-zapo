// @generated wudysoft-api — /api/download/soundcloud
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/soundcloud","name":"download-soundcloud","versions":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23],"params":["url","quality"],"required":["url"],"primary":"url","image":null,"title":"Soundcloud","kind":"image","resp":["success","code","result","error","title","author","audio_url","duration","thumbnail","message","downloadLinks","messages"]};

export default {
  name: "download-soundcloud",
  aliases: ["downloadsoundcloud"],
  description: "Soundcloud (API download) · 23 versi",
  example: "download-soundcloud <url> --v 23",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
