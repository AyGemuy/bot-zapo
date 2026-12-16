// @generated wudysoft-api — /api/game/emoji (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "game/emoji",
  name: "game-emoji",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Emoji"
};

export default {
  name: "game-emoji",
  aliases: ["gameemoji"],
  description: "Emoji (API game)",
  example: "game-emoji",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
