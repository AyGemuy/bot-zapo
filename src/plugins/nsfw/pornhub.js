// @generated wudysoft-api — /api/nsfw/pornhub (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"nsfw/pornhub","name":"pornhub","params":["action","query","url"],"required":["action"],"actions":["search","detail"],"options":{"action":["search","detail"]},"primary":"query","image":null,"title":"Pornhub"};

export default {
  name: "pornhub",
  aliases: [],
  description: "Pornhub (API nsfw)",
  example: "pornhub <query>",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
