// @generated wudysoft-api — /api/islami/alkitab (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"islami/alkitab","name":"alkitab","params":["action","query"],"required":["action"],"actions":["list","detail","search"],"options":{"action":["list","detail","search"]},"primary":"query","image":null,"title":"Alkitab","resp":["status","action"]};

export default {
  name: "alkitab",
  aliases: [],
  description: "Alkitab (API islami)",
  example: "alkitab <query>",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
