// @generated wudysoft-api — /api/download/rednote
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "download/rednote",
  name: "rednote",
  versions: [1, 2, 3, 4],
  params: ["url"],
  required: ["url"],
  primary: "url",
  image: null,
  title: "Rednote",
  kind: "text",
  resp: ["success", "message", "error", "result"]
};

export default {
  name: "rednote",
  aliases: [],
  description: "Rednote (API download) · 4 versi",
  example: "rednote <url> --v 4",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
