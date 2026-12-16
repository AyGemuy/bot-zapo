// @generated wudysoft-api — /api/search/gsmarena (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/gsmarena",
  name: "gsmarena",
  params: ["action"],
  required: ["action"],
  actions: ["search", "detail"],
  primary: null,
  image: null,
  title: "Gsmarena"
};

export default {
  name: "gsmarena",
  aliases: [],
  description: "Gsmarena (API search)",
  example: "gsmarena",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
