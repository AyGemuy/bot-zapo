// @generated wudysoft-api — /api/nsfw/eporner (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"nsfw/eporner","name":"nsfw-eporner","params":["action","query","url"],"required":["action"],"actions":["search","detail"],"options":{"action":["search","detail"]},"primary":"query","image":null,"title":"Eporner"};

export default {
  name: "nsfw-eporner",
  aliases: ["nsfweporner"],
  description: "Eporner (API nsfw)",
  example: "nsfw-eporner <query>",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
