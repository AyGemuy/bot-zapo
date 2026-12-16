// @generated wudysoft-api — /api/search/fares (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/fares",
  name: "fares",
  params: ["query"],
  required: ["query"],
  primary: "query",
  image: null,
  title: "Fares"
};

export default {
  name: "fares",
  aliases: [],
  description: "Fares (API search)",
  example: "fares <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
