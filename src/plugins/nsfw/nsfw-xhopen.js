// @generated wudysoft-api — /api/nsfw/xhopen (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"nsfw/xhopen","name":"nsfw-xhopen","params":["action","keyword","url"],"required":["action"],"actions":["home","search","detail"],"options":{"action":["home","search","detail"]},"primary":"url","image":null,"title":"Xhopen","resp":["status","action"]};

export default {
  name: "nsfw-xhopen",
  aliases: ["nsfwxhopen"],
  description: "Xhopen (API nsfw)",
  example: "nsfw-xhopen <url>",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
