// @generated wudysoft-api — /api/download/nhentai
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "download/nhentai",
  name: "download-nhentai",
  versions: [1, 2],
  params: ["url", "id"],
  required: [],
  primary: "url",
  image: null,
  title: "Nhentai",
  kind: "data",
  resp: ["status", "total", "results", "error", "result", "success", "input", "extractedId"]
};

export default {
  name: "download-nhentai",
  aliases: ["downloadnhentai"],
  description: "Nhentai (API download) · 2 versi",
  example: "download-nhentai <url> --v 2",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
