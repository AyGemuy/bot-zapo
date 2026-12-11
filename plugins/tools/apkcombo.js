// @generated wudysoft-api — /api/apps/apkcombo (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "apps/apkcombo",
  name: "apkcombo",
  params: ["action", "query", "url"],
  required: [],
  actions: ["search", "detail"],
  primary: "query",
  image: null,
  title: "Apkcombo",
  resp: [
    "appName",
    "version",
    "developer",
    "downloadPage",
    "apkSize",
    "iconUrl",
    "oldVersions",
    "oldLink"
  ]
};

export default {
  name: "apkcombo",
  aliases: [],
  description: "Apkcombo (API apps)",
  example: "apkcombo <query>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
