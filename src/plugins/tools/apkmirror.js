// @generated wudysoft-api — /api/apps/apk-mirror (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"apps/apk-mirror","name":"apkmirror","params":["action","query","url","limit"],"required":["action"],"actions":["search","detail","download"],"primary":"query","image":null,"title":"Apk Mirror"};

export default {
  name: "apkmirror",
  aliases: ["apk-mirror"],
  description: "Apk Mirror (API apps)",
  example: "apkmirror <query>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
