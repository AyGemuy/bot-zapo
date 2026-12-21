// @generated wudysoft-api — /api/nsfw/simontok (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"nsfw/simontok","name":"simontok","params":["action","query","url"],"required":["action"],"actions":["search","detail"],"options":{"action":["search","detail"]},"primary":"query","image":null,"title":"Simontok"};

export default {
  name: "simontok",
  aliases: [],
  description: "Simontok (API nsfw)",
  example: "simontok <query>",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
