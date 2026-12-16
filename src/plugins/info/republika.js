// @generated wudysoft-api — /api/news/republika (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "news/republika",
  name: "republika",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Republika",
  kind: "text",
  resp: ["status", "message"]
};

export default {
  name: "republika",
  aliases: [],
  description: "Republika (API news)",
  example: "republika",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
