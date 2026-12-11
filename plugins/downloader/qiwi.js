// @generated wudysoft-api — /api/download/qiwi
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "download/qiwi",
  name: "qiwi",
  params: ["url"],
  required: ["url"],
  primary: "url",
  image: null,
  title: "Qiwi",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "qiwi",
  aliases: [],
  description: "Qiwi (API download)",
  example: "qiwi <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
