// @generated wudysoft-api — /api/apps/apkgk (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "apps/apkgk",
  name: "apkgk",
  params: ["action", "query", "url"],
  required: [],
  primary: "query",
  image: null,
  title: "Apkgk"
};

export default {
  name: "apkgk",
  aliases: [],
  description: "Apkgk (API apps)",
  example: "apkgk <query>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
