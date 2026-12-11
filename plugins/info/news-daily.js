// @generated wudysoft-api — /api/news/daily (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "news/daily",
  name: "news-daily",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Daily",
  kind: "text",
  resp: ["status", "message"]
};

export default {
  name: "news-daily",
  aliases: ["newsdaily"],
  description: "Daily (API news)",
  example: "news-daily",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
