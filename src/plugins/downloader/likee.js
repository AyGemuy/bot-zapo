// @generated wudysoft-api — /api/download/likee
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/likee","name":"likee","versions":[1,2,3],"v":{"1":{"params":["url"],"required":["url"],"kind":"data","resp":["result"]},"2":{"params":["url"],"required":["url"],"kind":"data","resp":["result"]},"3":{"params":["url"],"required":["url"],"kind":"data","resp":["status","result"]}},"params":["url"],"required":["url"],"primary":"url","image":null,"title":"Likee","kind":"data","resp":["status","result"]};

export default {
  name: "likee",
  aliases: [],
  description: "Likee (API download) · 3 versi",
  example: "likee <url> --v 3",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
