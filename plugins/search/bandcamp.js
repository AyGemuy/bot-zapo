// @generated wudysoft-api — /api/search/bandcamp (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/bandcamp",
  name: "bandcamp",
  params: ["action"],
  required: ["action"],
  actions: ["search", "detail"],
  primary: null,
  image: null,
  title: "Bandcamp"
};

export default {
  name: "bandcamp",
  aliases: [],
  description: "Bandcamp (API search)",
  example: "bandcamp",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
