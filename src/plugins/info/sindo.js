// @generated wudysoft-api — /api/news/sindo (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "news/sindo",
  name: "sindo",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Sindo",
  kind: "text",
  resp: ["status", "message"]
};

export default {
  name: "sindo",
  aliases: [],
  description: "Sindo (API news)",
  example: "sindo",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
