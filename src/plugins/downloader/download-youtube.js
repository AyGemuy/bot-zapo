// @generated wudysoft-api — /api/download/youtube
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/youtube","name":"download-youtube","versions":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80],"params":["url","format","quality","id","mode","type","audio","video","extension","host","query","ext","fid","action","debug","logging","delay_ms","raw","provider"],"required":[],"actions":["search","download","status","convert","info"],"options":{"action":["search","download","status","convert","info"]},"primary":"url","image":null,"title":"Youtube","kind":"image","resp":["result","title","thumbnail","description","downloadUrl","success","data","original","author","links","code","status"]};

export default {
  name: "download-youtube",
  aliases: ["downloadyoutube"],
  description: "Youtube (API download) · 79 versi",
  example: "download-youtube <url> --v 80",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
