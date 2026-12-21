// @generated wudysoft-api — /api/apps/get-mods-apk (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"apps/get-mods-apk","name":"getmodsapk","params":["action","query"],"required":[],"primary":"query","image":null,"title":"Get Mods Apk"};

export default {
  name: "getmodsapk",
  aliases: ["get-mods-apk"],
  description: "Get Mods Apk (API apps)",
  example: "getmodsapk <query>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
