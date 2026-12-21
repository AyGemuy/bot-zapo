// @generated wudysoft-api — /api/news/kompas (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"news/kompas","name":"kompas","versions":[1,2],"v":{"1":{"params":[],"required":[]},"2":{"params":[],"required":[]}},"params":[],"required":[],"primary":null,"image":null,"title":"Kompas"};

export default {
  name: "kompas",
  aliases: [],
  description: "Kompas (API news) · 2 versi",
  example: "kompas --v 2",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
