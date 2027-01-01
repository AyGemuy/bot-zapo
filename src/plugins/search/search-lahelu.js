// @generated wudysoft-api — /api/search/lahelu (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/lahelu","name":"search-lahelu","params":["action","query"],"required":["action"],"actions":["recommendation","search"],"options":{"action":["recommendation","search"]},"primary":"query","image":null,"title":"Lahelu"};

export default {
  name: "search-lahelu",
  aliases: ["searchlahelu"],
  description: "Lahelu (API search)",
  example: "search-lahelu <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
