// @generated wudysoft-api — /api/nsfw/indo-porn (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"nsfw/indo-porn","name":"indo-porn","params":["action","query","url"],"required":["action"],"actions":["home","search","detail"],"options":{"action":["home","search","detail"]},"primary":"query","image":null,"title":"Indo Porn","resp":["action"]};

export default {
  name: "indo-porn",
  aliases: ["indoporn"],
  description: "Indo Porn (API nsfw)",
  example: "indo-porn <query>",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
