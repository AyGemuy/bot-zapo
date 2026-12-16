// @generated wudysoft-api — /api/apps/apkhouse (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "apps/apkhouse",
  name: "apkhouse",
  params: ["action", "query", "url"],
  required: [],
  primary: "query",
  image: null,
  title: "Apkhouse"
};

export default {
  name: "apkhouse",
  aliases: [],
  description: "Apkhouse (API apps)",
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
