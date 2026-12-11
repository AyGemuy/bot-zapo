// @generated wudysoft-api — /api/download/pinterest
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "download/pinterest",
  name: "download-pinterest",
  versions: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18],
  params: ["url", "action", "query", "image_url"],
  required: [],
  actions: ["download", "search", "reverse"],
  primary: "query",
  image: null,
  title: "Pinterest",
  kind: "text",
  resp: [
    "status",
    "msg",
    "result",
    "error",
    "source",
    "success",
    "title",
    "count",
    "description",
    "link2"
  ]
};

export default {
  name: "download-pinterest",
  aliases: ["downloadpinterest"],
  description: "Pinterest (API download) · 18 versi",
  example: "download-pinterest <query> --v 18",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
