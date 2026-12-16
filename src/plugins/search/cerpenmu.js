// @generated wudysoft-api — /api/search/cerpenmu (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/cerpenmu",
  name: "cerpenmu",
  params: ["action", "query"],
  required: [],
  primary: "query",
  image: null,
  title: "Cerpenmu"
};

export default {
  name: "cerpenmu",
  aliases: [],
  description: "Cerpenmu (API search)",
  example: "cerpenmu <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
