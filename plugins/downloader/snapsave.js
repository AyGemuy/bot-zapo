// @generated wudysoft-api — /api/download/snapsave
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "download/snapsave",
  name: "snapsave",
  params: ["url"],
  required: ["url"],
  primary: "url",
  image: null,
  title: "Snapsave",
  kind: "data",
  resp: ["status", "code", "result"]
};

export default {
  name: "snapsave",
  aliases: [],
  description: "Snapsave (API download)",
  example: "snapsave <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
