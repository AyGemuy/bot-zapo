// @generated wudysoft-api — /api/news/detik (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "news/detik",
  name: "detik",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Detik",
  kind: "text",
  resp: ["status", "message"]
};

export default {
  name: "detik",
  aliases: [],
  description: "Detik (API news)",
  example: "detik",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
