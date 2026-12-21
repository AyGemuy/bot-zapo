// @generated wudysoft-api — /api/film/drama-wave
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"film/drama-wave","name":"dramawave","params":["action"],"required":["action"],"primary":null,"image":null,"title":"Drama Wave","kind":"data","resp":["status","action","value","result"]};

export default {
  name: "dramawave",
  aliases: ["drama-wave"],
  description: "Drama Wave (API film)",
  example: "dramawave",
  category: "Film",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
