// @generated wudysoft-api — /api/tools/cloud-scraper (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/cloud-scraper","name":"cloudscraper","params":["url"],"required":["url"],"primary":"url","image":null,"title":"Cloud Scraper"};

export default {
  name: "cloudscraper",
  aliases: ["cloud-scraper"],
  description: "Cloud Scraper (API tools)",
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
