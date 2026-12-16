// @generated wudysoft-api — /api/apps/apkbolt (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "apps/apkbolt",
  name: "apkbolt",
  params: ["action", "query", "url"],
  required: [],
  primary: "query",
  image: null,
  title: "Apkbolt"
};

export default {
  name: "apkbolt",
  aliases: [],
  description: "Apkbolt (API apps)",
  example: "apkbolt <query>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
