// @generated wudysoft-api — /api/download/lazada
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "download/lazada",
  name: "lazada",
  params: ["url"],
  required: ["url"],
  primary: "url",
  image: null,
  title: "Lazada",
  kind: "data",
  resp: ["result", "error"]
};

export default {
  name: "lazada",
  aliases: [],
  description: "Lazada (API download)",
  example: "lazada <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
