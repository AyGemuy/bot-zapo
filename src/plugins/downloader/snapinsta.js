// @generated wudysoft-api — /api/download/snapinsta
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "download/snapinsta",
  name: "snapinsta",
  params: ["url"],
  required: ["url"],
  primary: "url",
  image: null,
  title: "Snapinsta",
  kind: "data",
  resp: ["success", "error", "output"]
};

export default {
  name: "snapinsta",
  aliases: [],
  description: "Snapinsta (API download)",
  example: "snapinsta <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
