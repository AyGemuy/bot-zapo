// @generated wudysoft-api — /api/apps/apk-folks (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"apps/apk-folks","name":"apk-folks","params":["action","query","url"],"required":[],"primary":"query","image":null,"title":"Apk Folks"};

export default {
  name: "apk-folks",
  aliases: ["apkfolks"],
  description: "Apk Folks (API apps)",
  example: "apk-folks <query>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
