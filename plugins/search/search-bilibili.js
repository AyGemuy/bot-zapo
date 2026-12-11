// @generated wudysoft-api — /api/search/bilibili (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/bilibili",
  name: "search-bilibili",
  params: ["query"],
  required: ["query"],
  primary: "query",
  image: null,
  title: "Bilibili"
};

export default {
  name: "search-bilibili",
  aliases: ["searchbilibili"],
  description: "Bilibili (API search)",
  example: "search-bilibili <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
