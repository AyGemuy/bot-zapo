// @generated wudysoft-api — /api/download/slideshare
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "download/slideshare",
  name: "slideshare",
  versions: [1, 2, 3, 4, 5],
  params: ["action", "url"],
  required: [],
  actions: ["search", "download"],
  primary: "url",
  image: null,
  title: "Slideshare",
  kind: "data",
  resp: ["download", "image_urls", "image_count", "format", "buffer", "success"]
};

export default {
  name: "slideshare",
  aliases: [],
  description: "Slideshare (API download) · 5 versi",
  example: "slideshare <url> --v 5",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
