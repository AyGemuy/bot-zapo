// @generated wudysoft-api — /api/game/tebak-kata (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "game/tebak-kata",
  name: "tebak-kata",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Tebak Kata"
};

export default {
  name: "tebak-kata",
  aliases: ["tebakkata"],
  description: "Tebak Kata (API game)",
  example: "tebak-kata",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
