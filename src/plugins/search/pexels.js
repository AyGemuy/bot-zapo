// @generated wudysoft-api — /api/search/pexels (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/pexels",
  name: "pexels",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Pexels"
};

export default {
  name: "pexels",
  aliases: [],
  description: "Pexels (API search)",
  example: "pexels",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
