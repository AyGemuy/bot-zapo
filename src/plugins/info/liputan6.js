// @generated wudysoft-api — /api/news/liputan-6 (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"news/liputan-6","name":"liputan6","params":[],"required":[],"primary":null,"image":null,"title":"Liputan 6","kind":"text","resp":["status","message"]};

export default {
  name: "liputan6",
  aliases: ["liputan-6"],
  description: "Liputan 6 (API news)",
  example: "liputan6",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
