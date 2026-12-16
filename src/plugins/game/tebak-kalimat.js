// @generated wudysoft-api — /api/game/tebak-kalimat (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "game/tebak-kalimat",
  name: "tebak-kalimat",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Tebak Kalimat"
};

export default {
  name: "tebak-kalimat",
  aliases: [],
  description: "Tebak Kalimat (API game)",
  example: "tebak-kalimat",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
