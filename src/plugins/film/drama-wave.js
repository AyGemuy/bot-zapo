// @generated wudysoft-api — /api/film/drama-wave
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"film/drama-wave","name":"drama-wave","params":["action"],"required":["action"],"primary":null,"image":null,"title":"Drama Wave","kind":"data","resp":["status","action","value","result"]};

export default {
  name: "drama-wave",
  aliases: ["dramawave"],
  description: "Drama Wave (API film)",
  example: "drama-wave",
  category: "Film",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
