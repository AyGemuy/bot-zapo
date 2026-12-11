// @generated wudysoft-api — /api/tools/summary/youtube
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/summary/youtube",
  name: "summary-youtube",
  versions: [1, 2, 3, 4],
  params: ["url"],
  required: ["url"],
  primary: "url",
  image: null,
  title: "Summary Youtube",
  kind: "text",
  resp: [
    "error",
    "summary",
    "metadata",
    "usage",
    "finish",
    "transcript",
    "text",
    "count",
    "videoId",
    "revisionId"
  ]
};

export default {
  name: "summary-youtube",
  aliases: ["summaryyoutube"],
  description: "Summary Youtube (API tools) · 4 versi",
  example: "summary-youtube <url> --v 4",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
