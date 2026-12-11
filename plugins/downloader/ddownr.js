// @generated wudysoft-api — /api/download/ddownr
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "download/ddownr",
  name: "ddownr",
  params: ["url", "format"],
  required: ["url"],
  primary: "url",
  image: null,
  title: "Ddownr",
  kind: "image",
  resp: ["id", "image", "title", "downloadUrl"]
};

export default {
  name: "ddownr",
  aliases: [],
  description: "Ddownr (API download)",
  example: "ddownr <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
