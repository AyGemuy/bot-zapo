// @generated wudysoft-api — /api/search/pintarnya (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/pintarnya","name":"pintarnya","params":["action","q","city_id"],"required":["action"],"actions":["search","similar","employer_jobs","filters","categories","locations","suggestions","merchandising"],"options":{"action":["search","similar","employer_jobs","filters","categories","locations","suggestions","merchandising"]},"primary":"q","image":null,"title":"Pintarnya","resp":["action"]};

export default {
  name: "pintarnya",
  aliases: [],
  description: "Pintarnya (API search)",
  example: "pintarnya <q>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
