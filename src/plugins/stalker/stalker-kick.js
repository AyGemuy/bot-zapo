// @generated wudysoft-api — /api/stalker/kick (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"stalker/kick","name":"stalker-kick","params":["action","q"],"required":["action"],"actions":["stalk","clips","videos","search","download","status","version"],"options":{"action":["stalk","clips","videos","search","download","status","version"]},"primary":"q","image":null,"title":"Kick","resp":["action"]};

export default {
  name: "stalker-kick",
  aliases: ["stalkerkick"],
  description: "Kick (API stalker)",
  example: "stalker-kick <q>",
  category: "Stalker",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
