// @generated wudysoft-api — /api/game/tebak-hero-ml
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"game/tebak-hero-ml","name":"tebak-hero-ml","params":[],"required":[],"primary":null,"image":null,"title":"Tebak Hero Ml","kind":"image","resp":["status","creator","question","answer","image","quiz","hint","meta","details"]};

export default {
  name: "tebak-hero-ml",
  aliases: ["tebakheroml"],
  description: "Tebak Hero Ml (API game)",
  example: "tebak-hero-ml",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
