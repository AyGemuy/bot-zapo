// @generated wudysoft-api — /api/game/trivia-maker (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"game/trivia-maker","name":"trivia-maker","params":["topic"],"required":[],"primary":null,"image":null,"title":"Trivia Maker"};

export default {
  name: "trivia-maker",
  aliases: [],
  description: "Trivia Maker (API game)",
  example: "trivia-maker",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
