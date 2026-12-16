// @generated wudysoft-api — /api/search/9gag (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/9gag",
  name: "9gag",
  params: ["query", "url"],
  required: [],
  primary: "query",
  image: null,
  title: "9gag"
};

export default {
  name: "9gag",
  aliases: [],
  description: "9gag (API search)",
  example: "9gag <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
