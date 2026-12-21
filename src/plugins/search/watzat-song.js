// @generated wudysoft-api — /api/search/watzat-song (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/watzat-song","name":"watzat-song","params":["action","q","id"],"required":["action"],"actions":["home","search","detail","genres","sorts"],"options":{"action":["home","search","detail","genres","sorts"]},"primary":"q","image":null,"title":"Watzat Song","resp":["status","action"]};

export default {
  name: "watzat-song",
  aliases: ["watzatsong"],
  description: "Watzat Song (API search)",
  example: "watzat-song <q>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
