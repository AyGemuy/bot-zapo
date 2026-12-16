// @generated wudysoft-api — /api/search/top-gg (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/top-gg",
  name: "top-gg",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Top Gg",
  resp: ["action"]
};

export default {
  name: "top-gg",
  aliases: ["topgg"],
  description: "Top Gg (API search)",
  example: "top-gg",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
