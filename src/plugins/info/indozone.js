// @generated wudysoft-api — /api/news/indo-zone (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"news/indo-zone","name":"indozone","params":[],"required":[],"primary":null,"image":null,"title":"Indo Zone","kind":"text","resp":["status","message"]};

export default {
  name: "indozone",
  aliases: ["indo-zone"],
  description: "Indo Zone (API news)",
  example: "indozone",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
