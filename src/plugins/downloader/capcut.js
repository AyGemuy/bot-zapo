// @generated wudysoft-api — /api/download/capcut
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/capcut","name":"capcut","versions":[1,2,3,4,5,6,7],"v":{"1":{"params":["url","type","query"],"required":[],"method":"get","kind":"data","resp":["result"]},"2":{"params":["url"],"required":["url"],"resp":["error","details"]},"3":{"params":["url"],"required":["url"]},"4":{"params":["url"],"required":["url"],"kind":"text","resp":["status","result","comments","message"]},"5":{"params":["url"],"required":["url"],"kind":"text","resp":["error","msg","success","message"]},"6":{"params":["url"],"required":["url"],"kind":"text","resp":["status","msg","message"]},"7":{"params":["url"],"required":["url"],"kind":"data","resp":["status","result","msg","data"]}},"params":["url"],"required":["url"],"primary":"url","image":null,"title":"Capcut","kind":"data","resp":["status","result","msg","data"]};

export default {
  name: "capcut",
  aliases: [],
  description: "Capcut (API download) · 7 versi",
  example: "capcut <url> --v 7",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
