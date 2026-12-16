// @generated wudysoft-api — /api/game/tebak-anime (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "game/tebak-anime",
  name: "tebak-anime",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Tebak Anime"
};

export default {
  name: "tebak-anime",
  aliases: [],
  description: "Tebak Anime (API game)",
  example: "tebak-anime",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
