// @generated wudysoft-api — /api/download/ssyoutube
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "download/ssyoutube",
  name: "ssyoutube",
  params: ["url"],
  required: ["url"],
  primary: "url",
  image: null,
  title: "Ssyoutube",
  kind: "data",
  resp: ["success", "error", "output"]
};

export default {
  name: "ssyoutube",
  aliases: [],
  description: "Ssyoutube (API download)",
  example: "ssyoutube <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
