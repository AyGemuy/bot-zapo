// @generated wudysoft-api — /api/game/tebak-jkt48 (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "game/tebak-jkt48",
  name: "tebak-jkt48",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Tebak Jkt48"
};

export default {
  name: "tebak-jkt48",
  aliases: ["tebakjkt48"],
  description: "Tebak Jkt48 (API game)",
  example: "tebak-jkt48",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
