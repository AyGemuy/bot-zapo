// @generated wudysoft-api — /api/search/itunes (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/itunes",
  name: "itunes",
  params: ["query"],
  required: ["query"],
  primary: "query",
  image: null,
  title: "Itunes"
};

export default {
  name: "itunes",
  aliases: [],
  description: "Itunes (API search)",
  example: "itunes <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
