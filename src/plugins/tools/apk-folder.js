// @generated wudysoft-api — /api/apps/apk-folder (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"apps/apk-folder","name":"apk-folder","params":["action","query","url","limit"],"required":["action"],"actions":["search","detail"],"options":{"action":["search","detail"]},"primary":"query","image":null,"title":"Apk Folder"};

export default {
  name: "apk-folder",
  aliases: ["apkfolder"],
  description: "Apk Folder (API apps)",
  example: "apk-folder <query>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
