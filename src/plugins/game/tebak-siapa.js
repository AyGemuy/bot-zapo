// @generated wudysoft-api — /api/game/tebak-siapa (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "game/tebak-siapa",
  name: "tebak-siapa",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Tebak Siapa"
};

export default {
  name: "tebak-siapa",
  aliases: ["tebaksiapa"],
  description: "Tebak Siapa (API game)",
  example: "tebak-siapa",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
