// @generated wudysoft-api — /api/apps/apk-folks (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"apps/apk-folks","name":"apkfolks","params":["action","query","url"],"required":[],"primary":"query","image":null,"title":"Apk Folks"};

export default {
  name: "apkfolks",
  aliases: ["apk-folks"],
  description: "Apk Folks (API apps)",
  example: "apkfolks <query>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
