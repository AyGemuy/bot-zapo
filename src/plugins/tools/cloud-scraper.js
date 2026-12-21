// @generated wudysoft-api — /api/tools/cloud-scraper (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/cloud-scraper","name":"cloud-scraper","params":["url"],"required":["url"],"primary":"url","image":null,"title":"Cloud Scraper"};

export default {
  name: "cloud-scraper",
  aliases: ["cloudscraper"],
  description: "Cloud Scraper (API tools)",
  example: "cloud-scraper <url>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
