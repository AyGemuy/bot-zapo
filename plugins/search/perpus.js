// @generated wudysoft-api — /api/search/perpus (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/perpus",
  name: "perpus",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Perpus",
  resp: ["action"]
};

export default {
  name: "perpus",
  aliases: [],
  description: "Perpus (API search)",
  example: "perpus",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
