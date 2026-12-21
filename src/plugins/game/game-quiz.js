// @generated wudysoft-api — /api/game/quiz (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"game/quiz","name":"game-quiz","versions":[1,2,3],"v":{"1":{"params":[],"required":[],"kind":"data","resp":["result"]},"2":{"params":[],"required":[]},"3":{"params":[],"required":[]}},"params":[],"required":[],"primary":null,"image":null,"title":"Quiz"};

export default {
  name: "game-quiz",
  aliases: ["gamequiz"],
  description: "Quiz (API game) · 3 versi",
  example: "game-quiz --v 3",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
