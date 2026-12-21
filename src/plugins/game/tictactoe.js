// @generated wudysoft-api — /api/game/tic-tac-toe (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"game/tic-tac-toe","name":"tictactoe","params":["action","gameId","box"],"required":[],"actions":["create","get","move","reset"],"method":"get","primary":null,"image":null,"title":"Tic Tac Toe","kind":"text","resp":["game","message"]};

export default {
  name: "tictactoe",
  aliases: ["tic-tac-toe"],
  description: "Tic Tac Toe (API game)",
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
