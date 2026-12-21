// @generated wudysoft-api — /api/tools/summary/youtube (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/summary/youtube","name":"summary-youtube","versions":[1,2,3,4],"v":{"1":{"params":["url"],"required":["url"],"resp":["error"]},"2":{"params":["url"],"required":["url"],"resp":["summary","metadata","usage","finish"]},"3":{"params":["url"],"required":["url"],"kind":"text","resp":["summary","transcript","text","count"]},"4":{"params":["url"],"required":["url"],"resp":["videoId","revisionId","summary"]}},"params":["url"],"required":["url"],"primary":"url","image":null,"title":"Summary Youtube","resp":["videoId","revisionId","summary"]};

export default {
  name: "summary-youtube",
  aliases: ["summaryyoutube"],
  description: "Summary Youtube (API tools) · 4 versi",
  example: "summary-youtube <url> --v 4",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
