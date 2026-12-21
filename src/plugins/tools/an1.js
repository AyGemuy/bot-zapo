// @generated wudysoft-api — /api/apps/an1 (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"apps/an1","name":"an1","params":["action","type","query","url"],"required":["action"],"actions":["home","tags","search","detail"],"options":{"action":["home","tags","search","detail"]},"primary":"query","image":null,"title":"An1","resp":["status","action"]};

export default {
  name: "an1",
  aliases: [],
  description: "An1 (API apps)",
  example: "an1 <query>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
