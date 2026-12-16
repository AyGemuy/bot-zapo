// @generated wudysoft-api — /api/download/9xbuddy
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "download/9xbuddy",
  name: "9xbuddy",
  versions: [1, 2],
  params: ["url"],
  required: ["url"],
  primary: "url",
  image: null,
  title: "9xbuddy",
  kind: "data",
  resp: [
    "success",
    "selected",
    "selected_format",
    "url",
    "size",
    "base64",
    "buffer",
    "error",
    "media",
    "info"
  ]
};

export default {
  name: "9xbuddy",
  aliases: [],
  description: "9xbuddy (API download) · 2 versi",
  example: "9xbuddy <url> --v 2",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
