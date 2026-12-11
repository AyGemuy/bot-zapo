// @generated wudysoft-api — /api/search/clip-cafe (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/clip-cafe",
  name: "clip-cafe",
  params: ["action"],
  required: [],
  actions: ["search", "detail", "download"],
  primary: null,
  image: null,
  title: "Clip Cafe"
};

export default {
  name: "clip-cafe",
  aliases: ["clipcafe"],
  description: "Clip Cafe (API search)",
  example: "clip-cafe",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
