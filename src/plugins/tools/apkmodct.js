// @generated wudysoft-api — /api/apps/apkmodct (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"apps/apkmodct","name":"apkmodct","params":["action","query","url"],"required":["action"],"actions":["home","search","detail","download"],"options":{"action":["home","search","detail","download"]},"primary":"query","image":null,"title":"Apkmodct","resp":["status","action"]};

export default {
  name: "apkmodct",
  aliases: [],
  description: "Apkmodct (API apps)",
  example: "apkmodct <query>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
