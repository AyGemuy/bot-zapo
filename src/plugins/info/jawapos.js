// @generated wudysoft-api — /api/news/jawapos (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "news/jawapos",
  name: "jawapos",
  params: ["action"],
  required: ["action"],
  actions: ["menu", "search", "latest", "detail", "category", "author"],
  primary: null,
  image: null,
  title: "Jawapos",
  resp: ["status", "action"]
};

export default {
  name: "jawapos",
  aliases: [],
  description: "Jawapos (API news)",
  example: "jawapos",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
