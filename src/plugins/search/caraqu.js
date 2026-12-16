// @generated wudysoft-api — /api/search/caraqu (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/caraqu",
  name: "caraqu",
  params: ["action", "query"],
  required: [],
  primary: "query",
  image: null,
  title: "Caraqu"
};

export default {
  name: "caraqu",
  aliases: [],
  description: "Caraqu (API search)",
  example: "caraqu <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
