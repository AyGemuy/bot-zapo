// @generated wudysoft-api — /api/apps/apkpure (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"apps/apkpure","name":"apkpure","params":["action","pkg","query","developer","version"],"required":["action"],"actions":["slug","search","info","versions","dev_app","detail","download","download_web"],"options":{"action":["slug","search","info","versions","dev_app","detail","download","download_web"]},"primary":"query","image":null,"title":"Apkpure","resp":["status","action"]};

export default {
  name: "apkpure",
  aliases: [],
  description: "Apkpure (API apps)",
  example: "apkpure <query>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
