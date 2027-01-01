// @generated wudysoft-api — /api/nsfw/xvideos (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"nsfw/xvideos","name":"nsfw-xvideos","params":["action","query","url"],"required":["action"],"actions":["search","detail"],"options":{"action":["search","detail"]},"primary":"query","image":null,"title":"Xvideos"};

export default {
  name: "nsfw-xvideos",
  aliases: ["nsfwxvideos"],
  description: "Xvideos (API nsfw)",
  example: "nsfw-xvideos <query>",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
