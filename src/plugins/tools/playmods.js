// @generated wudysoft-api — /api/apps/playmods (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "apps/playmods",
  name: "playmods",
  params: ["action", "query"],
  required: [],
  primary: "query",
  image: null,
  title: "Playmods"
};

export default {
  name: "playmods",
  aliases: [],
  description: "Playmods (API apps)",
  example: "playmods <query>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
