// @generated wudysoft-api — /api/game/question
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"game/question","name":"game-question","params":["difficulty"],"required":[],"primary":null,"image":null,"title":"Question","kind":"data","resp":["results"]};

export default {
  name: "game-question",
  aliases: ["gamequestion"],
  description: "Question (API game)",
  example: "game-question",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
