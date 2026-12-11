// @generated wudysoft-api — /api/search/dataset (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/dataset",
  name: "dataset",
  params: ["query"],
  required: ["query"],
  primary: "query",
  image: null,
  title: "Dataset"
};

export default {
  name: "dataset",
  aliases: [],
  description: "Dataset (API search)",
  example: "dataset <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
