// @generated wudysoft-api — /api/download/fastdl
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "download/fastdl",
  name: "fastdl",
  params: ["url"],
  required: ["url"],
  primary: "url",
  image: null,
  title: "Fastdl",
  kind: "data",
  resp: ["success", "error", "output"]
};

export default {
  name: "fastdl",
  aliases: [],
  description: "Fastdl (API download)",
  example: "fastdl <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
