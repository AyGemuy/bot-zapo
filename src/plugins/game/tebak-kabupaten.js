// @generated wudysoft-api — /api/game/tebak-kabupaten
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"game/tebak-kabupaten","name":"tebak-kabupaten","params":[],"required":[],"primary":null,"image":null,"title":"Tebak Kabupaten","kind":"text","resp":["status","creator","question","answer","logo","portrait_images","hint","details","error"]};

export default {
  name: "tebak-kabupaten",
  aliases: ["tebakkabupaten"],
  description: "Tebak Kabupaten (API game)",
  example: "tebak-kabupaten",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
