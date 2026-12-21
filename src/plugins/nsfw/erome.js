// @generated wudysoft-api — /api/nsfw/erome (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"nsfw/erome","name":"erome","params":["action","query","url","order"],"required":["action"],"actions":["search","detail"],"options":{"action":["search","detail"]},"primary":"query","image":null,"title":"Erome"};

export default {
  name: "erome",
  aliases: [],
  description: "Erome (API nsfw)",
  example: "erome <query>",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
