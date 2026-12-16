// @generated wudysoft-api — /api/search/synk (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/synk",
  name: "synk",
  params: ["action", "query", "url", "source"],
  required: [],
  primary: "query",
  image: null,
  title: "Synk",
  resp: [
    "latestVersion",
    "license",
    "npmLink",
    "installCommand",
    "stats",
    "githubStats",
    "allVersionsLink",
    "versionData"
  ]
};

export default {
  name: "synk",
  aliases: [],
  description: "Synk (API search)",
  example: "synk <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
