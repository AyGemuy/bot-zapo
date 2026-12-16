// @generated wudysoft-api — /api/download/sssinstagram
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "download/sssinstagram",
  name: "sssinstagram",
  params: ["url"],
  required: ["url"],
  primary: "url",
  image: null,
  title: "Sssinstagram",
  kind: "data",
  resp: ["success", "error", "output"]
};

export default {
  name: "sssinstagram",
  aliases: [],
  description: "Sssinstagram (API download)",
  example: "sssinstagram <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
