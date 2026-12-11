// @generated wudysoft-api — /api/search/azmto (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/azmto",
  name: "azmto",
  params: ["action", "query"],
  required: [],
  primary: "query",
  image: null,
  title: "Azmto"
};

export default {
  name: "azmto",
  aliases: [],
  description: "Azmto (API search)",
  example: "azmto <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
