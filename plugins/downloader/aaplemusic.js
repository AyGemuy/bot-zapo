// @generated wudysoft-api — /api/download/aaplemusic
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "download/aaplemusic",
  name: "aaplemusic",
  params: ["url"],
  required: ["url"],
  primary: "url",
  image: null,
  title: "Aaplemusic",
  kind: "data",
  resp: ["apple", "search", "download"]
};

export default {
  name: "aaplemusic",
  aliases: [],
  description: "Aaplemusic (API download)",
  example: "aaplemusic <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
