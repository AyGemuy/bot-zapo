// @generated wudysoft-api — /api/apps/apk-house (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"apps/apk-house","name":"apkhouse","params":["action","query","url"],"required":[],"primary":"query","image":null,"title":"Apk House"};

export default {
  name: "apkhouse",
  aliases: ["apk-house"],
  description: "Apk House (API apps)",
  example: "apkhouse <query>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
