// @generated wudysoft-api — /api/game/susunkata (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "game/susunkata",
  name: "susunkata",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Susunkata"
};

export default {
  name: "susunkata",
  aliases: [],
  description: "Susunkata (API game)",
  example: "susunkata",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
