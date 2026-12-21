// @generated wudysoft-api — /api/search/deviantart (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/deviantart","name":"deviantart","params":["action","query","url"],"required":["action"],"actions":["search","detail"],"options":{"action":["search","detail"]},"primary":"query","image":null,"title":"Deviantart","resp":["status"]};

export default {
  name: "deviantart",
  aliases: [],
  description: "Deviantart (API search)",
  example: "deviantart <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
