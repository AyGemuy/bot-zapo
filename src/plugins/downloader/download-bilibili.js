// @generated wudysoft-api — /api/download/bilibili
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "download/bilibili",
  name: "download-bilibili",
  versions: [1, 2],
  params: ["url", "action", "query", "quality"],
  required: [],
  actions: ["download", "search", "getVideo"],
  primary: "query",
  image: null,
  title: "Bilibili",
  kind: "image",
  resp: [
    "success",
    "error",
    "platform",
    "title",
    "duration",
    "images",
    "parts",
    "video",
    "audio",
    "originVideo",
    "metadata",
    "status"
  ]
};

export default {
  name: "download-bilibili",
  aliases: ["downloadbilibili"],
  description: "Bilibili (API download) · 2 versi",
  example: "download-bilibili <query> --v 2",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
