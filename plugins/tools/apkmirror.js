// @generated wudysoft-api — /api/apps/apkmirror (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "apps/apkmirror",
  name: "apkmirror",
  params: ["action", "query", "url", "limit"],
  required: ["action"],
  actions: ["search", "detail", "download"],
  primary: "query",
  image: null,
  title: "Apkmirror"
};

export default {
  name: "apkmirror",
  aliases: [],
  description: "Apkmirror (API apps)",
  example: "apkmirror <query>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
