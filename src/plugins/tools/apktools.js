// @generated wudysoft-api — /api/apps/apk-tools (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"apps/apk-tools","name":"apktools","params":["action","query","url"],"required":[],"actions":["search","detail","variant"],"primary":"query","image":null,"title":"Apk Tools","kind":"text","resp":["error","title","rating","version","size","developer","category","packageName","os","description","screenshots","downloadLink"]};

export default {
  name: "apktools",
  aliases: ["apk-tools"],
  description: "Apk Tools (API apps)",
  example: "apktools <query>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
