// @generated wudysoft-api — /api/download/krakenfiles
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "download/krakenfiles",
  name: "krakenfiles",
  params: ["url"],
  required: ["url"],
  primary: "url",
  image: null,
  title: "Krakenfiles",
  kind: "data",
  resp: ["metadata", "download"]
};

export default {
  name: "krakenfiles",
  aliases: [],
  description: "Krakenfiles (API download)",
  example: "krakenfiles <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
