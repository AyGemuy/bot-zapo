// @generated wudysoft-api — /api/apps/apk-mirror (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"apps/apk-mirror","name":"apk-mirror","params":["action","query","url","limit"],"required":["action"],"actions":["search","detail","download"],"options":{"action":["search","detail","download"]},"primary":"query","image":null,"title":"Apk Mirror"};

export default {
  name: "apk-mirror",
  aliases: ["apkmirror"],
  description: "Apk Mirror (API apps)",
  example: "apk-mirror <query>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
