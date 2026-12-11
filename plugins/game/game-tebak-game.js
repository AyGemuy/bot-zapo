// @generated wudysoft-api — /api/game/tebak-game (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "game/tebak-game",
  name: "game-tebak-game",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Tebak Game"
};

export default {
  name: "game-tebak-game",
  aliases: ["gametebakgame"],
  description: "Tebak Game (API game)",
  example: "game-tebak-game",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
