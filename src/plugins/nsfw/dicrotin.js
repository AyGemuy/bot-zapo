// @generated wudysoft-api — /api/nsfw/dicrotin (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"nsfw/dicrotin","name":"dicrotin","params":["action","query","url"],"required":["action"],"actions":["search","detail"],"options":{"action":["search","detail"]},"primary":"query","image":null,"title":"Dicrotin"};

export default {
  name: "dicrotin",
  aliases: [],
  description: "Dicrotin (API nsfw)",
  example: "dicrotin <query>",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
