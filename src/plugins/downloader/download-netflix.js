// @generated wudysoft-api — /api/download/netflix
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "download/netflix",
  name: "download-netflix",
  params: ["url"],
  required: ["url"],
  primary: "url",
  image: null,
  title: "Netflix",
  kind: "data",
  resp: ["error", "url"]
};

export default {
  name: "download-netflix",
  aliases: ["downloadnetflix"],
  description: "Netflix (API download)",
  example: "download-netflix <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
