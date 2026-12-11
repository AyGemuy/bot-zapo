// @generated wudysoft-api — /api/anime/trace (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "anime/trace",
  name: "trace",
  params: ["force_one", "model", "ai_detect", "is_multi", "imageUrl"],
  required: ["imageUrl"],
  primary: null,
  image: "imageUrl",
  title: "Trace"
};

export default {
  name: "trace",
  aliases: [],
  description: "Trace (API anime)",
  example: "trace",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
