// @generated wudysoft-api — /api/apps/apkfolder (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "apps/apkfolder",
  name: "apkfolder",
  params: ["action", "query", "url", "limit"],
  required: ["action"],
  actions: ["search", "detail"],
  primary: "query",
  image: null,
  title: "Apkfolder"
};

export default {
  name: "apkfolder",
  aliases: [],
  description: "Apkfolder (API apps)",
  example: "apkfolder <query>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
