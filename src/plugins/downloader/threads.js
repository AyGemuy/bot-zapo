// @generated wudysoft-api — /api/download/threads
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "download/threads",
  name: "threads",
  versions: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
  params: ["url"],
  required: [],
  primary: "url",
  image: null,
  title: "Threads",
  kind: "video",
  resp: [
    "success",
    "error",
    "user",
    "caption",
    "media",
    "errorDetails",
    "data",
    "timestamp",
    "cookies",
    "downloads",
    "video",
    "short_code"
  ]
};

export default {
  name: "threads",
  aliases: [],
  description: "Threads (API download) · 15 versi",
  example: "threads <url> --v 15",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
