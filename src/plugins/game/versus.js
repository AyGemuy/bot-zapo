// @generated wudysoft-api — /api/game/versus
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "game/versus",
  name: "versus",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Versus",
  kind: "image",
  resp: ["success", "winner", "highScore", "image", "theme", "players", "error"]
};

export default {
  name: "versus",
  aliases: [],
  description: "Versus (API game)",
  example: "versus",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
