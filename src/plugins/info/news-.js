// @generated wudysoft-api — /api/news (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"news","name":"news-","versions":[1],"v":{"1":{"params":["news","type","slug"],"required":["news","type"]}},"params":["news","type","slug"],"required":["news","type"],"primary":"news","image":null,"title":""};

export default {
  name: "news-",
  aliases: ["news"],
  description: " (API news) · 1 versi",
  example: "news- <news> --v 1",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
