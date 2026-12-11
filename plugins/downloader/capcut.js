// @generated wudysoft-api — /api/download/capcut
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "download/capcut",
  name: "capcut",
  versions: [1, 2, 3, 4, 5, 6, 7],
  params: ["url", "type", "query"],
  required: [],
  primary: "query",
  image: null,
  title: "Capcut",
  kind: "text",
  resp: ["result", "error", "details", "status", "comments", "message", "msg", "success", "data"]
};

export default {
  name: "capcut",
  aliases: [],
  description: "Capcut (API download) · 7 versi",
  example: "capcut <query> --v 7",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
