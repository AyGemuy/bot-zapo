// @generated wudysoft-api — /api/search/wiki (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/wiki","name":"search-wiki","params":["query"],"required":["query"],"primary":"query","image":null,"title":"Wiki"};

export default {
  name: "search-wiki",
  aliases: ["searchwiki"],
  description: "Wiki (API search)",
  example: "search-wiki <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
