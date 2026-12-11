// @generated wudysoft-api — /api/apps/apkhome (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "apps/apkhome",
  name: "apkhome",
  params: ["action", "query", "url"],
  required: [],
  primary: "query",
  image: null,
  title: "Apkhome"
};

export default {
  name: "apkhome",
  aliases: [],
  description: "Apkhome (API apps)",
  example: "apkhome <query>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
