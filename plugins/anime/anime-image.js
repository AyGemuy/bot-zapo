// @generated wudysoft-api — /api/anime/image (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "anime/image",
  name: "anime-image",
  params: ["anime"],
  required: ["anime"],
  primary: "anime",
  image: null,
  title: "Image"
};

export default {
  name: "anime-image",
  aliases: ["animeimage"],
  description: "Image (API anime)",
  example: "anime-image <anime>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
