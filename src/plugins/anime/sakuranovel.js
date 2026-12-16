// @generated wudysoft-api — /api/anime/sakuranovel (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "anime/sakuranovel",
  name: "sakuranovel",
  params: ["action"],
  required: ["action"],
  actions: ["home", "search", "detail", "chapter", "genres", "novel_list"],
  primary: null,
  image: null,
  title: "Sakuranovel",
  resp: ["status", "action"]
};

export default {
  name: "sakuranovel",
  aliases: [],
  description: "Sakuranovel (API anime)",
  example: "sakuranovel",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
