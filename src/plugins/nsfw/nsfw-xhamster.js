// @generated wudysoft-api — /api/nsfw/xhamster (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"nsfw/xhamster","name":"nsfw-xhamster","params":["action","query","url"],"required":["action"],"actions":["search","detail"],"options":{"action":["search","detail"]},"primary":"query","image":null,"title":"Xhamster"};

export default {
  name: "nsfw-xhamster",
  aliases: ["nsfwxhamster"],
  description: "Xhamster (API nsfw)",
  example: "nsfw-xhamster <query>",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
