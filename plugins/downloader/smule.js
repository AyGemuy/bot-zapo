// @generated wudysoft-api — /api/download/smule
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "download/smule",
  name: "smule",
  versions: [1, 2, 3],
  params: ["url"],
  required: ["url"],
  primary: "url",
  image: null,
  title: "Smule",
  kind: "text",
  resp: [
    "downloadUrl",
    "filename",
    "converted",
    "directDownload",
    "title",
    "thumbnail",
    "quality",
    "format",
    "rawInfo",
    "success",
    "error",
    "debug"
  ]
};

export default {
  name: "smule",
  aliases: [],
  description: "Smule (API download) · 3 versi",
  example: "smule <url> --v 3",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
