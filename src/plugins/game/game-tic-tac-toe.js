// @generated wudysoft-api — /api/game/tic-tac-toe (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"game/tic-tac-toe","name":"game-tic-tac-toe","params":["action","gameId","box"],"required":[],"method":"get","primary":null,"image":null,"title":"Tic Tac Toe","kind":"text","resp":["game","message"]};

export default {
  name: "game-tic-tac-toe",
  aliases: ["gametictactoe"],
  description: "Tic Tac Toe (API game)",
  example: "game-tic-tac-toe",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
