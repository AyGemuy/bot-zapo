// @generated wudysoft-api — /api/apps/apkcafe (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "apps/apkcafe",
  name: "apkcafe",
  params: ["action", "query", "url"],
  required: [],
  primary: "query",
  image: null,
  title: "Apkcafe"
};

export default {
  name: "apkcafe",
  aliases: [],
  description: "Apkcafe (API apps)",
  example: "apkcafe <query>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
