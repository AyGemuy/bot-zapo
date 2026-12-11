// @generated wudysoft-api — /api/tools/cloudscraper (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/cloudscraper",
  name: "cloudscraper",
  params: ["url"],
  required: ["url"],
  primary: "url",
  image: null,
  title: "Cloudscraper"
};

export default {
  name: "cloudscraper",
  aliases: [],
  description: "Cloudscraper (API tools)",
  example: "cloudscraper <url>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
