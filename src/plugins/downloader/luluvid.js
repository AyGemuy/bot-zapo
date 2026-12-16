// @generated wudysoft-api — /api/download/luluvid
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "download/luluvid",
  name: "luluvid",
  params: ["url", "output"],
  required: ["url"],
  primary: "url",
  image: null,
  title: "Luluvid",
  kind: "data",
  resp: ["success", "result"]
};

export default {
  name: "luluvid",
  aliases: [],
  description: "Luluvid (API download)",
  example: "luluvid <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
