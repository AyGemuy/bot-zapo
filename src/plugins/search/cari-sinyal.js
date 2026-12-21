// @generated wudysoft-api — /api/search/cari-sinyal (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/cari-sinyal","name":"cari-sinyal","params":["action","query","url"],"required":["action"],"actions":["search","detail"],"options":{"action":["search","detail"]},"primary":"query","image":null,"title":"Cari Sinyal","resp":["status","action"]};

export default {
  name: "cari-sinyal",
  aliases: ["carisinyal"],
  description: "Cari Sinyal (API search)",
  example: "cari-sinyal <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
