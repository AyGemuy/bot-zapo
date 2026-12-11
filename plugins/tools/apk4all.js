// @generated wudysoft-api — /api/apps/apk4all (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "apps/apk4all",
  name: "apk4all",
  params: ["action", "query", "url"],
  required: [],
  primary: "query",
  image: null,
  title: "Apk4all",
  resp: [
    "version",
    "update",
    "developer",
    "categories",
    "platforms",
    "fileSize",
    "downloads",
    "license",
    "packageName",
    "redirectLink",
    "downloadLink",
    "playStoreLink"
  ]
};

export default {
  name: "apk4all",
  aliases: [],
  description: "Apk4all (API apps)",
  example: "apk4all <query>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
