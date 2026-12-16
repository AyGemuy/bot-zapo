// @generated wudysoft-api — /api/game/quiz
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "game/quiz",
  name: "game-quiz",
  versions: [1, 2, 3],
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Quiz",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "game-quiz",
  aliases: ["gamequiz"],
  description: "Quiz (API game) · 3 versi",
  example: "game-quiz --v 3",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
