// @generated wudysoft-api — /api/anime/zoro (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "anime/zoro",
  name: "zoro",
  params: ["action", "episodeId", "id"],
  required: [],
  primary: "id",
  image: null,
  title: "Zoro"
};

export default {
  name: "zoro",
  aliases: [],
  description: "Zoro (API anime)",
  example: "zoro <id>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
