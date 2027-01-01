// @generated wudysoft-api — /api/stalker/freefire (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"stalker/freefire","name":"freefire","params":["action","id"],"required":["action"],"actions":["stalk","lookup","search","version","create_account","create_guest","register_game","login"],"options":{"action":["stalk","lookup","search","version","create_account","create_guest","register_game","login"]},"primary":"id","image":null,"title":"Freefire","resp":["action"]};

export default {
  name: "freefire",
  aliases: [],
  description: "Freefire (API stalker)",
  example: "freefire <id>",
  category: "Stalker",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
