// @generated wudysoft-api — /api/nsfw/rajabocil (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"nsfw/rajabocil","name":"rajabocil","params":["action","query","url"],"required":["action"],"actions":["home","search","detail"],"options":{"action":["home","search","detail"]},"primary":"query","image":null,"title":"Rajabocil","resp":["status","action"]};

export default {
  name: "rajabocil",
  aliases: [],
  description: "Rajabocil (API nsfw)",
  example: "rajabocil <query>",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
