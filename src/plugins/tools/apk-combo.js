// @generated wudysoft-api — /api/apps/apk-combo (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"apps/apk-combo","name":"apk-combo","params":["action","query","url"],"required":[],"actions":["search","detail"],"options":{"action":["search","detail"]},"primary":"query","image":null,"title":"Apk Combo","resp":["appName","version","developer","downloadPage","apkSize","iconUrl","oldVersions","oldLink"]};

export default {
  name: "apk-combo",
  aliases: ["apkcombo"],
  description: "Apk Combo (API apps)",
  example: "apk-combo <query>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
