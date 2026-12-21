// @generated wudysoft-api — /api/search/cari-sinyal (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/cari-sinyal","name":"carisinyal","params":["action","query","url"],"required":["action"],"actions":["search","detail"],"primary":"query","image":null,"title":"Cari Sinyal","resp":["status","action"]};

export default {
  name: "carisinyal",
  aliases: ["cari-sinyal"],
  description: "Cari Sinyal (API search)",
  example: "carisinyal <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
