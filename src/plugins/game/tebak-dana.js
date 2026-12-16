// @generated wudysoft-api — /api/game/tebak-dana
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "game/tebak-dana",
  name: "tebak-dana",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Tebak Dana",
  kind: "text",
  resp: ["status", "creator", "question", "options", "answer", "hint", "details", "error"]
};

export default {
  name: "tebak-dana",
  aliases: ["tebakdana"],
  description: "Tebak Dana (API game)",
  example: "tebak-dana",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
