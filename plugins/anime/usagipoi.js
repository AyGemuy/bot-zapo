// @generated wudysoft-api — /api/anime/usagipoi (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "anime/usagipoi",
  name: "usagipoi",
  params: ["action", "query", "url"],
  required: [],
  actions: ["search", "detail", "download"],
  primary: "query",
  image: null,
  title: "Usagipoi"
};

export default {
  name: "usagipoi",
  aliases: [],
  description: "Usagipoi (API anime)",
  example: "usagipoi <query>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
