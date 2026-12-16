// @generated wudysoft-api — /api/anime/video (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "anime/video",
  name: "anime-video",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Video"
};

export default {
  name: "anime-video",
  aliases: ["animevideo"],
  description: "Video (API anime)",
  example: "anime-video",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
