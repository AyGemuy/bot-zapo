// @generated wudysoft-api — /api/anime/manhwalist (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "anime/manhwalist",
  name: "manhwalist",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Manhwalist",
  resp: ["action"]
};

export default {
  name: "manhwalist",
  aliases: [],
  description: "Manhwalist (API anime)",
  example: "manhwalist",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
