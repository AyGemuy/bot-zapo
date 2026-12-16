// @generated wudysoft-api — /api/download/debrid
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "download/debrid",
  name: "debrid",
  params: ["url"],
  required: ["url"],
  primary: "url",
  image: null,
  title: "Debrid",
  kind: "data",
  resp: ["success", "name", "size", "host", "download", "provider"]
};

export default {
  name: "debrid",
  aliases: [],
  description: "Debrid (API download)",
  example: "debrid <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
