// @generated wudysoft-api — /api/search/ncs (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/ncs",
  name: "ncs",
  params: ["action"],
  required: ["action"],
  actions: [
    "home",
    "search",
    "detail",
    "getDownloadInfo",
    "download",
    "completeScraping",
    "getGenres",
    "getMoods"
  ],
  primary: null,
  image: null,
  title: "Ncs"
};

export default {
  name: "ncs",
  aliases: [],
  description: "Ncs (API search)",
  example: "ncs",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
