// @generated wudysoft-api — /api/maker/flamtext (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "maker/flamtext",
  name: "flamtext",
  params: ["query", "page"],
  required: ["query"],
  primary: "query",
  image: null,
  title: "Flamtext"
};

export default {
  name: "flamtext",
  aliases: [],
  description: "Flamtext (API maker)",
  example: "flamtext <query>",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
