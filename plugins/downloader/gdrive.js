// @generated wudysoft-api — /api/download/gdrive
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "download/gdrive",
  name: "gdrive",
  versions: [1],
  params: ["url"],
  required: ["url"],
  primary: "url",
  image: null,
  title: "Gdrive",
  kind: "text",
  resp: [
    "type",
    "details",
    "contents",
    "downloadUrl",
    "directDownload",
    "success",
    "data",
    "timestamp",
    "error",
    "message",
    "fallback"
  ]
};

export default {
  name: "gdrive",
  aliases: [],
  description: "Gdrive (API download) · 1 versi",
  example: "gdrive <url> --v 1",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
