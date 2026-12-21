// @generated wudysoft-api — /api/nsfw/cosx-play (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"nsfw/cosx-play","name":"cosx-play","params":["action","query","url"],"required":["action"],"actions":["search","detail"],"options":{"action":["search","detail"]},"primary":"query","image":null,"title":"Cosx Play"};

export default {
  name: "cosx-play",
  aliases: ["cosxplay"],
  description: "Cosx Play (API nsfw)",
  example: "cosx-play <query>",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
