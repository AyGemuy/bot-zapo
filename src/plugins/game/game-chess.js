// @generated wudysoft-api — /api/game/chess (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"game/chess","name":"game-chess","params":["action","id","from","to","fen","promotion"],"required":["action"],"primary":"id","image":null,"title":"Chess","kind":"text","resp":["gameId","boardImageUrl","currentTurn","inCheck","isCheckmate","isStalemate","isDraw","isGameOver","isThreefoldRepetition","moveComments","gameIds","message"]};

export default {
  name: "game-chess",
  aliases: ["gamechess"],
  description: "Chess (API game)",
  example: "game-chess <id>",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
