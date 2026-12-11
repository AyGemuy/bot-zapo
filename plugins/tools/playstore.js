// @generated wudysoft-api — /api/apps/playstore (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "apps/playstore",
  name: "playstore",
  params: ["action", "query", "url"],
  required: [],
  actions: ["search"],
  primary: "query",
  image: null,
  title: "Playstore"
};

export default {
  name: "playstore",
  aliases: [],
  description: "Playstore (API apps)",
  example: "playstore <query>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
