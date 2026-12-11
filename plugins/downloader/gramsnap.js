// @generated wudysoft-api — /api/download/gramsnap
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "download/gramsnap",
  name: "gramsnap",
  params: ["url"],
  required: ["url"],
  primary: "url",
  image: null,
  title: "Gramsnap",
  kind: "data",
  resp: ["success", "error", "output"]
};

export default {
  name: "gramsnap",
  aliases: [],
  description: "Gramsnap (API download)",
  example: "gramsnap <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
