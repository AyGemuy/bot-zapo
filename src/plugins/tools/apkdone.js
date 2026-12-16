// @generated wudysoft-api — /api/apps/apkdone (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "apps/apkdone",
  name: "apkdone",
  params: ["action", "query", "url"],
  required: [],
  primary: "query",
  image: null,
  title: "Apkdone"
};

export default {
  name: "apkdone",
  aliases: [],
  description: "Apkdone (API apps)",
  example: "apkdone <query>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
