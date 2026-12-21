// @generated wudysoft-api — /api/search/gsmarena (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/gsmarena","name":"gsmarena","params":["action","query","url"],"required":["action"],"actions":["search","detail"],"options":{"action":["search","detail"]},"primary":"query","image":null,"title":"Gsmarena"};

export default {
  name: "gsmarena",
  aliases: [],
  description: "Gsmarena (API search)",
  example: "gsmarena <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
