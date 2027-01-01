// @generated wudysoft-api — /api/search/font
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/font","name":"search-font","versions":[1,2,3,4,5,6,7],"params":["action","query","type","id"],"required":[],"actions":["search","category","download","detail","format"],"options":{"action":["search","category","download","detail","format"]},"primary":"query","image":null,"title":"Font","kind":"image","resp":["title","author","theme","totalDownloads","filename","image","note","download","url","mimeType","fileFormat","formatted"]};

export default {
  name: "search-font",
  aliases: ["searchfont"],
  description: "Font (API search) · 7 versi",
  example: "search-font <query> --v 7",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
