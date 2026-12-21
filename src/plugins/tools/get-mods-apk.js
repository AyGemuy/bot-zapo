// @generated wudysoft-api — /api/apps/get-mods-apk (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"apps/get-mods-apk","name":"get-mods-apk","params":["action","query"],"required":[],"primary":"query","image":null,"title":"Get Mods Apk"};

export default {
  name: "get-mods-apk",
  aliases: ["getmodsapk"],
  description: "Get Mods Apk (API apps)",
  example: "get-mods-apk <query>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
