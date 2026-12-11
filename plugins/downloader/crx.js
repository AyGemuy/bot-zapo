// @generated wudysoft-api — /api/download/crx
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "download/crx",
  name: "crx",
  versions: [1, 2],
  params: ["url"],
  required: ["url"],
  primary: "url",
  image: null,
  title: "Crx",
  kind: "data",
  resp: ["file_name", "result", "error", "originalInput", "source", "ok", "msg"]
};

export default {
  name: "crx",
  aliases: [],
  description: "Crx (API download) · 2 versi",
  example: "crx <url> --v 2",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
