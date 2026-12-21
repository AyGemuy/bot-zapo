// @generated wudysoft-api — /api/nsfw/bokepsin (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"nsfw/bokepsin","name":"bokepsin","params":["action","query","url"],"required":["action"],"actions":["search","detail"],"options":{"action":["search","detail"]},"primary":"query","image":null,"title":"Bokepsin"};

export default {
  name: "bokepsin",
  aliases: [],
  description: "Bokepsin (API nsfw)",
  example: "bokepsin <query>",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
