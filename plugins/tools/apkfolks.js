// @generated wudysoft-api — /api/apps/apkfolks (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "apps/apkfolks",
  name: "apkfolks",
  params: ["action", "query", "url"],
  required: [],
  primary: "query",
  image: null,
  title: "Apkfolks"
};

export default {
  name: "apkfolks",
  aliases: [],
  description: "Apkfolks (API apps)",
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
