// @generated wudysoft-api — /api/maker/cooltext/search (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "maker/cooltext/search",
  name: "cooltext-search",
  params: ["query"],
  required: ["query"],
  primary: "query",
  image: null,
  title: "Cooltext Search"
};

export default {
  name: "cooltext-search",
  aliases: ["cooltextsearch"],
  description: "Cooltext Search (API maker)",
  example: "cooltext-search <query>",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
