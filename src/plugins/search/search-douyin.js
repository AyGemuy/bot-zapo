// @generated wudysoft-api — /api/search/douyin (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/douyin","name":"search-douyin","params":["query"],"required":["query"],"primary":"query","image":null,"title":"Douyin"};

export default {
  name: "search-douyin",
  aliases: ["searchdouyin"],
  description: "Douyin (API search)",
  example: "search-douyin <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
