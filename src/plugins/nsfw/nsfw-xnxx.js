// @generated wudysoft-api — /api/nsfw/xnxx (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"nsfw/xnxx","name":"nsfw-xnxx","params":["action","query","url"],"required":["action"],"actions":["search","detail"],"options":{"action":["search","detail"]},"primary":"query","image":null,"title":"Xnxx"};

export default {
  name: "nsfw-xnxx",
  aliases: ["nsfwxnxx"],
  description: "Xnxx (API nsfw)",
  example: "nsfw-xnxx <query>",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
