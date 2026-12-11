// @generated wudysoft-api — /api/apps/apk4free (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "apps/apk4free",
  name: "apk4free",
  params: ["action", "query", "url"],
  required: [],
  primary: "query",
  image: null,
  title: "Apk4free"
};

export default {
  name: "apk4free",
  aliases: [],
  description: "Apk4free (API apps)",
  example: "apk4free <query>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
