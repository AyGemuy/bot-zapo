// @generated wudysoft-api — /api/search/gore (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/gore","name":"search-gore","versions":[1,2,3,4],"params":["action","page","query","keyword","q","url","slug"],"required":["action"],"actions":["home","search","detail"],"options":{"action":["home","search","detail"]},"primary":"query","image":null,"title":"Gore","resp":["action"]};

export default {
  name: "search-gore",
  aliases: ["searchgore"],
  description: "Gore (API search) · 4 versi",
  example: "search-gore <query> --v 4",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
