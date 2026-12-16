// @generated wudysoft-api — /api/search/bing (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/bing",
  name: "bing",
  params: ["query", "type", "count", "offset", "safeSearch"],
  required: [],
  primary: "query",
  image: null,
  title: "Bing"
};

export default {
  name: "bing",
  aliases: [],
  description: "Bing (API search)",
  example: "bing <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
