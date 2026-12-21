// @generated wudysoft-api — /api/news/liputan-6 (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"news/liputan-6","name":"liputan-6","params":[],"required":[],"primary":null,"image":null,"title":"Liputan 6","kind":"text","resp":["status","message"]};

export default {
  name: "liputan-6",
  aliases: ["liputan6"],
  description: "Liputan 6 (API news)",
  example: "liputan-6",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
