// @generated wudysoft-api — /api/download/snackvideo
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "download/snackvideo",
  name: "snackvideo",
  versions: [1, 2, 3, 4, 5],
  params: ["url"],
  required: ["url"],
  primary: "url",
  image: null,
  title: "Snackvideo",
  kind: "image",
  resp: [
    "success",
    "source",
    "metadata",
    "author",
    "media",
    "audio",
    "stats",
    "navigation",
    "error",
    "thumbnail",
    "description",
    "result"
  ]
};

export default {
  name: "snackvideo",
  aliases: [],
  description: "Snackvideo (API download) · 5 versi",
  example: "snackvideo <url> --v 5",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
