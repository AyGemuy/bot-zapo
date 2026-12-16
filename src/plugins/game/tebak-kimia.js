// @generated wudysoft-api — /api/game/tebak-kimia (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "game/tebak-kimia",
  name: "tebak-kimia",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Tebak Kimia"
};

export default {
  name: "tebak-kimia",
  aliases: ["tebakkimia"],
  description: "Tebak Kimia (API game)",
  example: "tebak-kimia",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
