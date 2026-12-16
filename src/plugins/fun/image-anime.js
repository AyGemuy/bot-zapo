// @generated wudysoft-api — /api/random/image/anime (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "random/image/anime",
  name: "image-anime",
  params: ["text", "random"],
  required: ["text"],
  primary: "text",
  image: null,
  title: "Image Anime"
};

export default {
  name: "image-anime",
  aliases: ["imageanime"],
  description: "Image Anime (API random)",
  example: "image-anime <text>",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
