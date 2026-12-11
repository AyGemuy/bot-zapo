// @generated wudysoft-api — /api/search/sourcegraph (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/sourcegraph",
  name: "sourcegraph",
  params: ["query"],
  required: ["query"],
  primary: "query",
  image: null,
  title: "Sourcegraph"
};

export default {
  name: "sourcegraph",
  aliases: [],
  description: "Sourcegraph (API search)",
  example: "sourcegraph <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
