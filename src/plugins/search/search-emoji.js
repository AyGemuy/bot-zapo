// @generated wudysoft-api — /api/search/emoji (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/emoji","name":"search-emoji","params":["query","emoji","action","type","url","target","emoji2"],"required":[],"method":"get","primary":"query","image":null,"title":"Emoji"};

export default {
  name: "search-emoji",
  aliases: [],
  description: "Emoji (API search)",
  example: "search-emoji <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
