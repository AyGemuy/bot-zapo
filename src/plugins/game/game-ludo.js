// @generated wudysoft-api — /api/game/ludo (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"game/ludo","name":"game-ludo","params":["action","id","total","player","a","b","c","d","bg","model","type","noimg"],"required":[],"primary":"id","image":null,"title":"Ludo","kind":"text","resp":["success","game","message","updatedState","sessions"]};

export default {
  name: "game-ludo",
  aliases: ["gameludo"],
  description: "Ludo (API game)",
  example: "game-ludo <id>",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
