// @generated wudysoft-api — /api/search/watzat-song (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/watzat-song","name":"watzatsong","params":["action","q","id"],"required":["action"],"actions":["home","search","detail","genres","sorts"],"primary":"q","image":null,"title":"Watzat Song","resp":["status","action"]};

export default {
  name: "watzatsong",
  aliases: ["watzat-song"],
  description: "Watzat Song (API search)",
  example: "watzatsong <q>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
