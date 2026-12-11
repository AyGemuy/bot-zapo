// @generated wudysoft-api — /api/info/supersus (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "info/supersus",
  name: "supersus",
  params: ["action"],
  required: ["action"],
  actions: [
    "profile",
    "player",
    "lookup",
    "stalk",
    "avatar",
    "news",
    "events",
    "all_news",
    "all_events",
    "news_detail",
    "videos",
    "site_info",
    "basic_data",
    "pictures",
    "roles",
    "version_notices",
    "constants"
  ],
  primary: null,
  image: null,
  title: "Supersus",
  resp: ["action"]
};

export default {
  name: "supersus",
  aliases: [],
  description: "Supersus (API info)",
  example: "supersus",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
