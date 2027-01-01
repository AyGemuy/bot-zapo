// @generated wudysoft-api — /api/search/kwai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/kwai","name":"search-kwai","params":["action","query","name","url"],"required":["action"],"actions":["home","search","profile","detail"],"options":{"action":["home","search","profile","detail"]},"primary":"query","image":null,"title":"Kwai","resp":["status","action"]};

export default {
  name: "search-kwai",
  aliases: ["searchkwai"],
  description: "Kwai (API search)",
  example: "search-kwai <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
