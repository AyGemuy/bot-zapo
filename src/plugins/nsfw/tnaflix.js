// @generated wudysoft-api — /api/nsfw/tnaflix (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"nsfw/tnaflix","name":"tnaflix","params":["action","query","url"],"required":["action"],"actions":["search","detail","home"],"options":{"action":["search","detail","home"]},"primary":"query","image":null,"title":"Tnaflix"};

export default {
  name: "tnaflix",
  aliases: [],
  description: "Tnaflix (API nsfw)",
  example: "tnaflix <query>",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
