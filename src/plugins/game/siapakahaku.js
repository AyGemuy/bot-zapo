// @generated wudysoft-api — /api/game/siapakahaku (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "game/siapakahaku",
  name: "siapakahaku",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Siapakahaku"
};

export default {
  name: "siapakahaku",
  aliases: [],
  description: "Siapakahaku (API game)",
  example: "siapakahaku",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
