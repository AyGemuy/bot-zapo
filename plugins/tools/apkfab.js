// @generated wudysoft-api — /api/apps/apkfab (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "apps/apkfab",
  name: "apkfab",
  params: ["action", "query", "url"],
  required: [],
  primary: "query",
  image: null,
  title: "Apkfab"
};

export default {
  name: "apkfab",
  aliases: [],
  description: "Apkfab (API apps)",
  example: "apkfab <query>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
