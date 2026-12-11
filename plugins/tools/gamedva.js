// @generated wudysoft-api — /api/apps/gamedva (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "apps/gamedva",
  name: "gamedva",
  params: ["action", "query"],
  required: [],
  primary: "query",
  image: null,
  title: "Gamedva"
};

export default {
  name: "gamedva",
  aliases: [],
  description: "Gamedva (API apps)",
  example: "gamedva <query>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
