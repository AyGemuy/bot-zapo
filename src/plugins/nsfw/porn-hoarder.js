// @generated wudysoft-api — /api/nsfw/porn-hoarder (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"nsfw/porn-hoarder","name":"porn-hoarder","params":["action","query","url"],"required":["action"],"actions":["search","detail","home"],"options":{"action":["search","detail","home"]},"primary":"query","image":null,"title":"Porn Hoarder"};

export default {
  name: "porn-hoarder",
  aliases: ["pornhoarder"],
  description: "Porn Hoarder (API nsfw)",
  example: "porn-hoarder <query>",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
