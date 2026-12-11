// @generated wudysoft-api — /api/download/d4y
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "download/d4y",
  name: "d4y",
  params: ["url"],
  required: ["url"],
  primary: "url",
  image: null,
  title: "D4y",
  kind: "data",
  resp: ["success", "error", "url"]
};

export default {
  name: "d4y",
  aliases: [],
  description: "D4y (API download)",
  example: "d4y <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
