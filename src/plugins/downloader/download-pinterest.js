// @generated wudysoft-api — /api/download/pinterest
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/pinterest","name":"download-pinterest","versions":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18],"v":{"1":{"params":["url"],"required":["url"]},"2":{"params":["url"],"required":["url"],"kind":"data","resp":["result"]},"3":{"params":["url"],"required":["url"]},"4":{"params":["url"],"required":["url"]},"5":{"params":["url"],"required":["url"]},"6":{"params":["url"],"required":["url"]},"7":{"params":["action","url","query","image_url"],"required":[],"actions":["download","search","reverse"]},"8":{"params":["url"],"required":["url"]},"9":{"params":["url"],"required":["url"]},"10":{"params":["url"],"required":["url"]},"11":{"params":["url"],"required":["url"],"resp":["status","msg"]},"12":{"params":["url"],"required":["url"],"kind":"data","resp":["status","result","msg"]},"13":{"params":["url"],"required":["url"],"resp":["error"]},"14":{"params":["url"],"required":["url"]},"15":{"params":["url"],"required":["url"],"resp":["source","success","error"]},"16":{"params":["url"],"required":["url"],"kind":"data","resp":["result","title","count"]},"17":{"params":["url"],"required":["url"]},"18":{"params":["url"],"required":["url"],"kind":"text","resp":["result","title","description","link2"]}},"params":["url"],"required":["url"],"primary":"url","image":null,"title":"Pinterest","kind":"text","resp":["result","title","description","link2"]};

export default {
  name: "download-pinterest",
  aliases: ["downloadpinterest"],
  description: "Pinterest (API download) · 18 versi",
  example: "download-pinterest <url> --v 18",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
