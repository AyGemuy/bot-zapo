// @generated wudysoft-api — /api/game/brainrot
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"game/brainrot","name":"game-brainrot","versions":[1,2,3,4],"params":[],"required":[],"primary":null,"image":null,"title":"Brainrot","kind":"text","resp":["error","message","result","stats"]};

export default {
  name: "game-brainrot",
  aliases: ["gamebrainrot"],
  description: "Brainrot (API game) · 4 versi",
  example: "game-brainrot --v 4",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
