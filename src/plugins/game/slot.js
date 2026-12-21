// @generated wudysoft-api — /api/game/slot
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"game/slot","name":"slot","versions":[1],"v":{"1":{"params":[],"required":[],"kind":"image","resp":["success","highScore","image","theme","size","counts","data","error"]}},"params":[],"required":[],"primary":null,"image":null,"title":"Slot","kind":"image","resp":["success","highScore","image","theme","size","counts","data","error"]};

export default {
  name: "slot",
  aliases: [],
  description: "Slot (API game) · 1 versi",
  example: "slot --v 1",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
