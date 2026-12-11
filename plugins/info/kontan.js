// @generated wudysoft-api — /api/news/kontan (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "news/kontan",
  name: "kontan",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Kontan",
  kind: "text",
  resp: ["status", "message"]
};

export default {
  name: "kontan",
  aliases: [],
  description: "Kontan (API news)",
  example: "kontan",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
