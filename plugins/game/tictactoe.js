// @generated wudysoft-api — /api/game/tictactoe (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "game/tictactoe",
  name: "tictactoe",
  params: ["action", "gameId", "box"],
  required: [],
  actions: ["create", "get", "move", "reset"],
  primary: null,
  image: null,
  title: "Tictactoe",
  kind: "text",
  resp: ["game", "message"]
};

export default {
  name: "tictactoe",
  aliases: [],
  description: "Tictactoe (API game)",
  example: "tictactoe",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
