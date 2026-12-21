// @generated wudysoft-api — /api/nsfw/crot-pedia (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"nsfw/crot-pedia","name":"crot-pedia","params":["action","query","url"],"required":["action"],"actions":["search","detail","download"],"options":{"action":["search","detail","download"]},"primary":"query","image":null,"title":"Crot Pedia"};

export default {
  name: "crot-pedia",
  aliases: ["crotpedia"],
  description: "Crot Pedia (API nsfw)",
  example: "crot-pedia <query>",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
