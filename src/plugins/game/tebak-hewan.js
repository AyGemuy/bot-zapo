// @generated wudysoft-api — /api/game/tebak-hewan
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"game/tebak-hewan","name":"tebak-hewan","params":[],"required":[],"primary":null,"image":null,"title":"Tebak Hewan","kind":"image","resp":["status","creator","question","answer","image","hint","details","error"]};

export default {
  name: "tebak-hewan",
  aliases: ["tebakhewan"],
  description: "Tebak Hewan (API game)",
  example: "tebak-hewan",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
