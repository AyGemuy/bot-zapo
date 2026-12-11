// @generated wudysoft-api — /api/game/quizz
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "game/quizz",
  name: "quizz",
  params: ["difficulty"],
  required: [],
  primary: null,
  image: null,
  title: "Quizz",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "quizz",
  aliases: [],
  description: "Quizz (API game)",
  example: "quizz",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
