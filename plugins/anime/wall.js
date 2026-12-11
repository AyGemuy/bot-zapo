// @generated wudysoft-api — /api/anime/wall (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "anime/wall",
  name: "wall",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Wall"
};

export default {
  name: "wall",
  aliases: [],
  description: "Wall (API anime)",
  example: "wall",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
