// @generated wudysoft-api — /api/game/tebak-surah (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "game/tebak-surah",
  name: "tebak-surah",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Tebak Surah"
};

export default {
  name: "tebak-surah",
  aliases: ["tebaksurah"],
  description: "Tebak Surah (API game)",
  example: "tebak-surah",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
