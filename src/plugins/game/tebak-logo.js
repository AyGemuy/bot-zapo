// @generated wudysoft-api — /api/game/tebak-logo
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"game/tebak-logo","name":"tebak-logo","params":[],"required":[],"primary":null,"image":null,"title":"Tebak Logo","kind":"image","resp":["status","creator","question","answer","image","hint","details","error"]};

export default {
  name: "tebak-logo",
  aliases: ["tebaklogo"],
  description: "Tebak Logo (API game)",
  example: "tebak-logo",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
