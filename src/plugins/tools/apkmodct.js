// @generated wudysoft-api — /api/apps/apkmodct (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "apps/apkmodct",
  name: "apkmodct",
  params: ["action"],
  required: ["action"],
  actions: ["home", "search", "detail", "download"],
  primary: null,
  image: null,
  title: "Apkmodct",
  resp: ["status", "action"]
};

export default {
  name: "apkmodct",
  aliases: [],
  description: "Apkmodct (API apps)",
  example: "apkmodct",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
