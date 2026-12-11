// @generated wudysoft-api — /api/search/github (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/github",
  name: "search-github",
  params: ["q", "language", "per_page", "page"],
  required: [],
  primary: "q",
  image: null,
  title: "Github"
};

export default {
  name: "search-github",
  aliases: ["searchgithub"],
  description: "Github (API search)",
  example: "search-github <q>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
